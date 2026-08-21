return {
  apply(ctx) {
    const web = ctx.get('web')
    const llm = ctx.get('llm')
    const adm = ctx.get('agentDefaultModel')
    const timer = ctx.get('timer')
    const shell = ctx.get('shell')
    const sp = ctx.get('sandboxPolicy')

    const DEFAULT_SERIES = '与你相恋到生命尽头'
    const CAT_ORDER = ['anime', 'manga', 'book', 'staff', 'fanworks']
    const progress = { active: false, bytes: 0, startedAt: 0 }
    const imagesBySeries = new Map()
    let lastAiError = ''

    const DEFAULT_PLAN = {
      aliases: ['与你相恋到生命尽头', 'きみが死ぬまで恋をしたい', '恋死', '死了都要爱', 'Kimiga Shinu made Koi wo Shitai'],
      categories: {
        anime: [
          '与你相恋到生命尽头 动画 最新 第几集 更新',
          'きみが死ぬまで恋をしたい アニメ 最新話 何話 放送',
          '恋死 アニメ 最新 何話 更新',
          '死了都要爱 动漫 更新到第几集',
          'Kimiga Shinu made Koi wo Shitai anime latest episode',
        ],
        manga: [
          'きみが死ぬまで恋をしたい 漫画 最新話 何話 更新',
          '与你相恋到生命尽头 漫画 网页版 最新话',
          '恋死 漫画 更新 最新話',
          '死了都要爱 漫画 最新一话',
        ],
        book: [
          'きみが死ぬまで恋をしたい 単行本 最新巻 何巻 発売',
          '与你相恋到生命尽头 实体书 最新卷 出版',
          '恋死 単行本 新刊 最新巻',
          'Kimiga Shinu made Koi wo Shitai tankoubon latest volume',
        ],
        staff: [
          'きみが死ぬまで恋をしたい 作者 最新情報 今週',
          'きみが死ぬまで恋をしたい アニメ 制作会社 スタッフ 今週',
          '恋死 公式X Twitter 最新情報 今週',
          '与你相恋到生命尽头 作者 制作组 本周 最新消息',
          '与你相恋到生命尽头 动画 制作组 本周 最新消息',
        ],
        fanworks: [
          '恋死 同人誌 新刊 今週',
          'きみが死ぬまで恋をしたい ファンアート 最新 今週 pixiv',
          '与你相恋到生命尽头 同人文 同人图 最新 微博 Lofter',
          '死了都要爱 同人 推荐 最新',
          'きみが死ぬまで恋をしたい AO3 fanfic recent',
        ],
      },
    }

    const cache = new Map()

    const fallbackPlan = (series) => ({
      aliases: [series],
      categories: {
        anime: [series + ' 动画 最新 第几集', series + ' anime latest episode', series + ' アニメ 最新話'],
        manga: [series + ' 漫画 最新话', series + ' 漫画 最新話', series + ' manga latest chapter'],
        book: [series + ' 实体书 最新卷', series + ' 単行本 最新巻', series + ' tankoubon latest volume'],
        staff: [series + ' 作者 最新消息 本周', series + ' 制作组 最新 今週', series + ' 公式 ツイート 今週', series + ' official news this week'],
        fanworks: [series + ' 同人 最新 推荐', series + ' ファンアート 今週', series + ' fanart fanfic recent'],
      },
    })

    const modelSelection = () => {
      try {
        const s = adm && adm.currentSelection()
        return (s && s.provider && s.model) ? s : undefined
      } catch (e) {
        return undefined
      }
    }

    const extractJson = (out, reasoning) => {
      const src = (out || reasoning || '').replace(/^```(?:json)?/m, '').replace(/```$/m, '').trim()
      if (!src) return undefined
      try {
        return JSON.parse(src)
      } catch (e) {
        /* 尝试截取首个完整 JSON 对象 */
      }
      const start = src.indexOf('{')
      if (start < 0) return undefined
      let depth = 0
      let inStr = false
      let esc = false
      for (let i = start; i < src.length; i += 1) {
        const ch = src[i]
        if (inStr) {
          if (esc) esc = false
          else if (ch === '\\') esc = true
          else if (ch === '"') inStr = false
          continue
        }
        if (ch === '"') inStr = true
        else if (ch === '{') depth += 1
        else if (ch === '}') {
          depth -= 1
          if (depth === 0) {
            try {
              return JSON.parse(src.slice(start, i + 1))
            } catch (e2) {
              return undefined
            }
          }
        }
      }
      return undefined
    }

    const llmJSON = async (system, user, fallback) => {
      try {
        if (!llm) {
          lastAiError = 'llm 服务不可用'
          return fallback
        }
        const sel = modelSelection()
        if (!sel) {
          lastAiError = '未获取到模型选择（agentDefaultModel）'
          return fallback
        }
        let out = ''
        let reasoning = ''
        try {
          for await (const chunk of llm.stream({
            provider: sel.provider,
            model: sel.model,
            reasoningEffort: 'low',
            system: system,
            messages: [{
              id: 'koin-ai',
              role: 'user',
              content: [{ type: 'text', text: user }],
              source: { kind: 'user' },
            }],
            temperature: 0.2,
            maxTokens: 4096,
          })) {
            if (chunk.type === 'text-delta') {
              out += chunk.text
            } else if (chunk.type === 'block-end' && chunk.block && chunk.block.type === 'text') {
              out += chunk.block.text
            } else if (chunk.type === 'reasoning-delta') {
              reasoning += chunk.text
            } else if (chunk.type === 'finish' && (chunk.reason.kind === 'error' || chunk.reason.kind === 'aborted')) {
              throw new Error('llm finish ' + chunk.reason.kind + ' ' + JSON.stringify(chunk.reason))
            }
          }
        } catch (e) {
          lastAiError = 'llm.stream: ' + String((e && e.message) || e)
          return fallback
        }
        const parsed = extractJson(out, reasoning)
        if (parsed === undefined) {
          lastAiError = 'llm 输出非 JSON: ' + (out || reasoning).slice(0, 200)
          return fallback
        }
        lastAiError = ''
        return parsed
      } catch (e) {
        lastAiError = 'llmJSON: ' + String((e && e.message) || e)
        return fallback
      }
    }

    const buildPlan = async (series) => {
      if (series === DEFAULT_SERIES) return { plan: DEFAULT_PLAN, note: '内置别名计划' }
      const fallback = fallbackPlan(series)
      const res = await llmJSON(
        '你是动漫资讯检索助手。根据用户给的作品名（可能是中文/日文/英文任意别名），输出 JSON：{"aliases":[3-6个别名],"categories":{"anime":[3条查询],"manga":[3条查询],"book":[3条查询],"staff":[3条查询],"fanworks":[3条查询]}}。staff 分类必须同时包含「系列名-作者」「系列名-制作组」两条独立查询，其余查询要覆盖该作品在各语言下的别名，并带上「最新/第几集/第几话/第几卷/今週/本周/同人」等时效词。只输出 JSON。',
        JSON.stringify({ series: series }),
        null,
      )
      if (res && typeof res === 'object' && res.categories && typeof res.categories === 'object') {
        const categories = {}
        for (const key of CAT_ORDER) {
          const qs = res.categories[key]
          categories[key] = Array.isArray(qs) ? qs.map(String).filter(Boolean).slice(0, 4) : []
          if (!categories[key].length) categories[key] = fallback.categories[key]
        }
        const aliases = Array.isArray(res.aliases)
          ? res.aliases.map(String).filter(Boolean).slice(0, 6)
          : fallback.aliases
        if (!aliases.length) aliases.push(series)
        return { plan: { aliases: aliases, categories: categories }, note: 'AI 生成查询计划' }
      }
      return { plan: fallback, note: '内置兜底计划' }
    }

    const extractProgress = (text) => {
      const found = new Set()
      const patterns = [
        /第\s*(\d{1,3})\s*[集話话]/g,
        /第\s*(\d{1,3})\s*[巻卷]/g,
        /(\d{1,3})\s*[話话集]/g,
        /(\d{1,3})\s*巻/g,
        /episode\s*(\d{1,3})/gi,
        /(?:chapter|vol(?:ume)?)[.\s]*(\d{1,3})/gi,
      ]
      for (const re of patterns) {
        let m
        while ((m = re.exec(text)) !== null && found.size < 8) {
          found.add(m[0].trim())
        }
      }
      return Array.from(found).slice(0, 8)
    }

    const resolveUrl = (src, base) => {
      const s = String(src || '').trim()
      if (!s || /^data:/i.test(s) || /^javascript:/i.test(s)) return ''
      if (/^[a-z]+:\/\//i.test(s)) return /^https?:\/\//i.test(s) ? s : ''
      if (s.startsWith('//')) return 'https:' + s
      const m = String(base || '').match(/^([a-z]+:\/\/[^/]+)(\/[^?#]*)?/i)
      if (!m) return ''
      const origin = m[1]
      if (s.startsWith('/')) return origin + s
      const dir = (m[2] || '/').replace(/\/[^/]*$/, '/')
      return origin + dir + s
    }

    const pickImage = (raw, pageUrl) => {
      if (!raw) return ''
      const isBad = (url) => {
        const u = String(url || '').toLowerCase()
        return !u || /^data:/i.test(u) || /^javascript:/i.test(u) || /\\.svg(?:[?#]|$)/.test(u) || /(?:logo|icon|avatar|sprite|banner|favicon|1x1|blank|pixel|spacer|placeholder)/.test(u)
      }
      let m = raw.match(/<meta[^>]+(?:property|name)=["']og:image["'][^>]+content=["']([^"']+)["']/i)
      if (!m) m = raw.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']og:image["']/i)
      if (m && !isBad(m[1])) return resolveUrl(m[1], pageUrl)
      const imgs = raw.match(/<img[^>]+src=["']([^"']+)["']/gi) || []
      for (const tag of imgs) {
        const sm = tag.match(/src=["']([^"']+)["']/i)
        if (sm && !isBad(sm[1])) return resolveUrl(sm[1], pageUrl)
      }
      const md = raw.match(/!\[[^\]]*\]\(([^)\s]+)\)/)
      if (md && !isBad(md[1])) return resolveUrl(md[1], pageUrl)
      return ''
    }

    const fetchPage = async (url, errors) => {
      let raw = ''
      let fetchErr = ''
      try {
        if (web && web.fetch) {
          const fetched = await web.fetch({ url: url })
          const body = fetched && fetched.body
          if (body && (body.kind === 'html' || body.kind === 'text')) raw = String(body.content)
        }
      } catch (e) {
        fetchErr = 'web.fetch: ' + String((e && e.message) || e)
      }
      if (!raw && shell) {
        try {
          const safeUrl = url.replace(/["']/g, '%22')
          const policy = sp ? sp.resolve({ mode: 'danger-full-access' }) : { mode: 'danger-full-access', workspaceRoot: '/' }
          const spec = shell.resolve({
            command: 'curl.exe -sL --max-time 10 -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36" "' + safeUrl + '"',
            timeoutMs: 13000,
            stdoutMaxBytes: 3000000,
            sandboxPolicy: policy,
          })
          const res = await shell.run(spec)
          if (res && res.exitCode === 0 && res.stdout && res.stdout.text) {
            raw = res.stdout.text
          } else if (errors) {
            errors.push((fetchErr ? fetchErr + '；' : '') + 'curl 退出码 ' + (res ? String(res.exitCode) : '?') + (res && res.stderr && res.stderr.text ? ' stderr: ' + res.stderr.text.slice(0, 120) : ''))
          }
        } catch (e) {
          if (errors) errors.push((fetchErr ? fetchErr + '；' : '') + 'shell: ' + String((e && e.message) || e))
        }
      } else if (!raw && !shell && errors) {
        errors.push(fetchErr ? fetchErr + '；shell 服务不可用' : 'shell 服务不可用')
      }
      return raw
    }

    let inflight = 0
    const fetchWaiters = []
    const withFetchSlot = async (fn) => {
      while (inflight >= 4) {
        await new Promise((resolve) => fetchWaiters.push(resolve))
      }
      inflight += 1
      try {
        return await fn()
      } finally {
        inflight -= 1
        const next = fetchWaiters.shift()
        if (next) next()
      }
    }

    const startBackgroundImages = (key, cats, heat, fallbackFocus) => {
      const state = { active: true, map: {}, errors: [], focus: fallbackFocus }
      imagesBySeries.set(key, state)
      ;(async () => {
        try {
          const seen = new Map()
          const tasks = []
          for (const c of cats) {
            for (const r of (c.results || []).slice(0, 4)) {
              if (r.url && !seen.has(r.url)) {
                seen.set(r.url, true)
                tasks.push({ url: r.url, cat: c.key })
              }
            }
          }
          const hot = []
          for (const c of cats) {
            for (const r of c.results) hot.push(r)
          }
          hot.sort((a, b) => (heat.get(b.url) || 0) - (heat.get(a.url) || 0))
          for (const r of hot.slice(0, 8)) {
            if (r.url && !seen.has(r.url)) {
              seen.set(r.url, true)
              tasks.push({ url: r.url, cat: 'hot' })
            }
          }
          let idx = 0
          const worker = async () => {
            while (idx < tasks.length) {
              const t = tasks[idx]
              idx += 1
              await withFetchSlot(async () => {
                const errs = []
                try {
                  const raw = await fetchPage(t.url, errs)
                  progress.bytes += raw.length
                  const entry = state.map[t.url] || {}
                  if (!entry.image) {
                    const img = pickImage(raw, t.url)
                    if (img) entry.image = img
                  }
                  if (t.cat === 'anime' || t.cat === 'manga' || t.cat === 'book') {
                    const text = raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 6000)
                    const hits = extractProgress(text)
                    if (hits.length) entry.progress = hits
                  }
                  state.map[t.url] = entry
                } catch (e) {
                  errs.push(String((e && e.message) || e))
                }
                if (errs.length) state.errors.push(t.url.slice(0, 60) + ': ' + errs.join(' | '))
              })
            }
          }
          await Promise.all([0, 1, 2, 3].map(worker))
          let bestFocus = null
          let bestHeat = 0
          for (const c of cats) {
            for (const r of c.results) {
              const e = state.map[r.url]
              const img = (e && e.image) || r.image || ''
              const h = heat.get(r.url) || 0
              if (img && h > bestHeat) {
                bestHeat = h
                bestFocus = { url: r.url, title: r.title, snippet: r.snippet, heat: h, image: img }
              }
            }
          }
          state.focus = bestFocus || fallbackFocus
          const cached = cache.get(key)
          if (cached && cached.categories) {
            for (const c of cached.categories) {
              for (const r of c.results) {
                const e = state.map[r.url]
                if (e) {
                  if (e.image) r.image = e.image
                  if (e.progress) r.progress = e.progress
                }
              }
            }
            if (state.focus) cached.focus = state.focus
          }
        } finally {
          state.active = false
        }
      })()
      return state
    }

    const runCategory = async (key, queries) => {
      const seen = new Set()
      const results = []
      const errors = []
      await Promise.all(queries.map(async (q) => {
        if (!q) return
        try {
          const res = await web.search({ query: q, maxResults: 6 })
          const sources = (res && res.sources) || []
          progress.bytes += JSON.stringify(sources).length
          for (const s of sources) {
            const url = String((s && s.url) || '')
            if (!url) continue
            if (!seen.has(url)) {
              seen.add(url)
              results.push({
                url: url,
                title: String((s && s.title) || url),
                snippet: String((s && s.snippet) || ''),
                publishedAt: String((s && s.publishedAt) || ''),
              })
            }
          }
        } catch (e) {
          errors.push(String((e && e.message) || e))
        }
      }))
      results.sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')))
      return { key: key, results: results, errors: errors }
    }

    const distill = async (series, cats) => {
      const input = { series: series, categories: {} }
      for (const c of cats) {
        input.categories[c.key] = {
          results: c.results.slice(0, 4).map((r) => ({
            title: (r.title || '').slice(0, 120),
            snippet: (r.snippet || '').slice(0, 220),
          })),
        }
      }
      const res = await llmJSON(
        '你是动漫资讯编辑。根据检索到的网页标题与摘要，为每个分类提炼「最准确的一条进度/事实信息」作为头条 headline，要求精炼：只保留核心信息本身（如「全13话（更新中）」「第6话更新」「最新第4卷 7月发售」），不要包含作品名、来源网站名、字幕组/汉化组名、UP主名等冗余前缀。再给一句 summary。staff 分类额外输出 names：作者/制作组/官方账号名称列表（用于蓝V标识）。只依据给定内容，不知道就说「暂未确认」。输出 JSON：{"anime":{"headline":"","summary":""},"manga":{"headline":"","summary":""},"book":{"headline":"","summary":""},"staff":{"headline":"","summary":"","names":[]},"fanworks":{"headline":"","summary":""}}。只输出 JSON。',
        JSON.stringify(input),
        null,
      )
      for (const c of cats) {
        const d = res && typeof res === 'object' ? res[c.key] : undefined
        if (d && typeof d.headline === 'string' && d.headline.trim()) {
          c.headline = d.headline.trim().slice(0, 80)
          c.summary = (typeof d.summary === 'string' ? d.summary : '').trim().slice(0, 160)
        } else {
          const top = c.results[0]
          c.headline = top ? String(top.title).slice(0, 80) : '暂无确认信息'
          c.summary = (top && top.snippet ? String(top.snippet).slice(0, 160) : '')
        }
        const names = (d && Array.isArray(d.names))
          ? d.names.map(String).filter((n) => n.length >= 2).slice(0, 10)
          : []
        if (names.length) {
          for (const r of c.results) {
            const hay = String(r.title || '') + ' ' + String(r.snippet || '')
            if (names.some((n) => hay.includes(n))) r.verified = true
          }
        }
      }
      return cats
    }

    const research = async (series, force) => {
      if (web === undefined) {
        return { ok: false, error: 'web 服务当前不可用（未挂载搜索提供方）' }
      }
      const key = String(series || DEFAULT_SERIES).trim() || DEFAULT_SERIES
      if (!force && cache.has(key)) {
        const cached = cache.get(key)
        return { ok: true, cached: true, fetchedAt: cached.fetchedAt, series: key, categories: cached.categories, focus: cached.focus, planNote: cached.planNote, aiNote: cached.aiNote }
      }
      progress.active = true
      progress.bytes = 0
      progress.startedAt = Date.now()
      try {
        const { plan, note } = await buildPlan(key)
        const cats = await Promise.all(CAT_ORDER.map((c) => runCategory(c, plan.categories[c] || [])))
        const heat = new Map()
        for (const c of cats) {
          for (const r of c.results) {
            heat.set(r.url, (heat.get(r.url) || 0) + 1)
          }
        }
        let focus = null
        let best = 0
        for (const c of cats) {
          for (const r of c.results) {
            const h = heat.get(r.url) || 0
            if (h > best) {
              best = h
              focus = { url: r.url, title: r.title, snippet: r.snippet, heat: h }
            }
          }
        }
        lastAiError = ''
        await distill(key, cats)
        const report = {
          ok: true,
          cached: false,
          fetchedAt: new Date().toISOString(),
          series: key,
          planNote: note,
          aiNote: lastAiError,
          imgNote: '',
          categories: cats,
          focus: focus,
        }
        cache.set(key, report)
        startBackgroundImages(key, cats, heat, focus)
        return report
      } catch (e) {
        return { ok: false, error: String((e && e.message) || e) }
      } finally {
        progress.active = false
      }
    }

    harness.handle('load', async (args) => {
      const key = String((args && args.series) || DEFAULT_SERIES).trim() || DEFAULT_SERIES
      if (cache.has(key)) {
        const cached = cache.get(key)
        return { ok: true, hasCache: true, series: key, fetchedAt: cached.fetchedAt, report: cached }
      }
      return { ok: true, hasCache: false, series: key }
    })

    harness.handle('search', async (args) => {
      const series = String((args && args.series) || DEFAULT_SERIES).trim() || DEFAULT_SERIES
      const force = !!(args && args.refresh)
      return research(series, force)
    })

    harness.handle('progress', async (args) => {
      const ms = Date.now() - progress.startedAt
      return { active: progress.active, bytes: progress.bytes, ms: ms > 0 ? ms : 0 }
    })

    harness.handle('images', async (args) => {
      const key = String((args && args.series) || DEFAULT_SERIES).trim() || DEFAULT_SERIES
      const st = imagesBySeries.get(key)
      if (!st) return { active: false, map: {}, errors: [], focus: null }
      return { active: st.active, map: st.map, errors: st.errors.slice(0, 5), focus: st.focus }
    })

    try {
      const tool = harness.defineTool({
        name: 'koin_research',
        description: '并行联网检索任意动漫作品的五类资讯（动画进度/漫画更新/实体书/动态/同人创作），由 AI 提炼各板块头条与聚焦热链，返回结构化 JSON（含词条首图 URL）。参数 series 为作品名（任意语言别名均可）。',
        parameters: {
          type: 'object',
          properties: { series: { type: 'string', description: '作品名称，如「与你相恋到生命尽头」或「葬送的芙莉莲」' } },
          required: ['series'],
        },
        output: {
          schema: { type: 'object', properties: {}, additionalProperties: true },
          render: (args, value) => [{ type: 'text', text: JSON.stringify(value) }],
        },
        execute: async (args, exec) => {
          const series = String((args && args.series) || DEFAULT_SERIES)
          const report = await research(series, true)
          if (report && report.ok) {
            const deadline = Date.now() + 90000
            while (Date.now() < deadline) {
              const st = imagesBySeries.get(series)
              if (!st || !st.active) break
              await timer.timeout(700)
            }
            const st = imagesBySeries.get(series)
            if (st && st.map) {
              let imgCount = 0
              for (const c of (report.categories || [])) {
                for (const r of c.results) {
                  const e = st.map[r.url]
                  if (e) {
                    if (e.image && !r.image) r.image = e.image
                    if (e.progress && !r.progress) r.progress = e.progress
                    if (r.image) imgCount += 1
                  }
                }
              }
              if (st.focus) report.focus = st.focus
              report.imgNote = '已提取图片 ' + imgCount + ' 张' + (st.errors && st.errors.length ? '；错误: ' + st.errors.slice(0, 3).join(' | ') : '')
            }
          }
          return report
        },
      })
      harness.registerTool(ctx, tool)
      console.log('koin_research tool registered')
    } catch (e) {
      console.error('tool register failed', String((e && e.message) || e))
    }
  },
}