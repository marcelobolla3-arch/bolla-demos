/* Collegamento all'assistente AI. NUOVO agente ElevenLabs creato per questa demo:
   agent_5201m8s0f8rmfy3a2919jk0cph74 (NON è Giulia agent_3801m7saffa4emnvnkkckjzn8nf3, che resta intatta).
   I due strumenti dell'agente (bc_cerca_disponibilita, bc_blocca_appuntamento) sono "client tools":
   li esegue QUESTA pagina sull'agenda condivisa locale (Engine), quindi voce e chat scrivono nello stesso calendario. */
(function (G) {
  const AGENT_ID = "agent_5201m8s0f8rmfy3a2919jk0cph74";
  const FORBIDDEN = { "agent_3801m7saffa4emnvnkkckjzn8nf3": 1 };
  const HOST = "api.elevenlabs.io";
  const E = G.Engine;

  function tools(canale, onTool) {
    return {
      bc_cerca_disponibilita: async p => { const r = E.toolCerca(p); onTool && onTool("bc_cerca_disponibilita", p, r); return JSON.stringify(r); },
      bc_blocca_appuntamento: async p => { const r = await E.toolBlocca(p, canale); onTool && onTool("bc_blocca_appuntamento", p, r); return JSON.stringify(r); }
    };
  }
  const explain = reason => /not available/i.test(reason || "") ?
    "L'agente ElevenLabs non è raggiungibile in questo momento. Usa il motore locale: funziona uguale sull'agenda." : (reason || "Connessione non riuscita");

  /* Chat testuale con l'agente AI (websocket pubblico, modalità solo testo) */
  function textSession(o) {
    if (FORBIDDEN[AGENT_ID]) throw new Error("agent id non valido");
    const T = tools(o.canale, o.onTool);
    const ws = new WebSocket(`wss://${HOST}/v1/convai/conversation?agent_id=${AGENT_ID}`);
    let open = false, queue = [];
    ws.onopen = () => ws.send(JSON.stringify({ type: "conversation_initiation_client_data", conversation_config_override: { conversation: { text_only: true }, agent: { language: "it" } } }));
    ws.onmessage = async ev => {
      const m = JSON.parse(ev.data);
      if (m.type === "conversation_initiation_metadata") { open = true; o.onConnect && o.onConnect(); queue.forEach(t => ws.send(JSON.stringify({ type: "user_message", text: t }))); queue = []; }
      else if (m.type === "ping") ws.send(JSON.stringify({ type: "pong", event_id: m.ping_event.event_id }));
      else if (m.type === "agent_response") o.onAgent(m.agent_response_event.agent_response);
      else if (m.type === "client_tool_call") {
        const c = m.client_tool_call, fn = T[c.tool_name];
        const result = fn ? await fn(c.parameters || {}) : JSON.stringify({ ok: false, errore: "strumento sconosciuto" });
        ws.send(JSON.stringify({ type: "client_tool_result", tool_call_id: c.tool_call_id, result, is_error: !fn }));
      }
    };
    ws.onclose = ev => { if (!open || ev.code !== 1000) o.onError && o.onError(explain(ev.reason)); };
    ws.onerror = () => {};
    return { send: t => open ? ws.send(JSON.stringify({ type: "user_message", text: t })) : queue.push(t), close: () => { try { ws.close(1000); } catch (e) {} } };
  }

  /* Voce con l'agente AI (SDK ufficiale @elevenlabs/client, copiato in vendor/) */
  async function voiceSession(o) {
    const SDK = G.ElevenLabsClient; if (!SDK) throw new Error("SDK ElevenLabs non caricato");
    return SDK.Conversation.startSession({
      agentId: AGENT_ID, connectionType: "websocket",
      clientTools: tools("telefono", o.onTool),
      onConnect: () => o.onStatus && o.onStatus("connesso"),
      onDisconnect: d => o.onStatus && o.onStatus("chiuso", d && (d.reason || d.closeReason || (d.context && d.context.reason))),
      onError: (msg) => o.onError && o.onError(explain(String(msg))),
      onModeChange: ({ mode }) => o.onMode && o.onMode(mode),
      onMessage: (p) => o.onMessage && o.onMessage(p.role || (p.source === "ai" ? "agent" : "user"), p.message)
    });
  }

  /* Voce LOCALE del browser (riconoscimento vocale + sintesi italiana) guidata dall'assistente locale */
  const SR = G.SpeechRecognition || G.webkitSpeechRecognition;
  const browserVoice = {
    canListen: !!SR, canSpeak: !!G.speechSynthesis,
    listen(lang = "it-IT") {
      return new Promise((res, rej) => { const r = new SR(); r.lang = lang; r.interimResults = false; r.maxAlternatives = 1;
        r.onresult = e => res(e.results[0][0].transcript); r.onerror = e => rej(e.error); r.onend = () => res(""); r.start(); browserVoice._r = r; });
    },
    stop() { try { browserVoice._r && browserVoice._r.abort(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} },
    /* Prepara il testo per la sintesi: nessun simbolo letto male, sigle e nomi del listino pronunciati bene */
    prep(text) {
      return String(text).replace(/[•·]/g, ". ").replace(/\n+/g, ". ").replace(/€/g, " euro").replace(/(\d+),(\d{2}) *euro/g, "$1 euro e $2")
        .replace(/\+(\d+)%/g, "più $1 per cento").replace(/(\d+)%/g, "$1 per cento").replace(/5\+1/g, "cinque più uno").replace(/\b0(\d):00/g, "$1").replace(/(\d{1,2}):00/g, "$1").replace(/\b0(\d):30/g, "$1:30").replace(/(\d{1,2}):30/g, "$1 e mezza").replace(/(\d{1,2}):(\d{2})/g, "$1 e $2")
        .replace(/–|—/g, ", ").replace(/\bNMF\b/g, "enne emme effe").replace(/Oxygeneo/gi, "Ossigeneo").replace(/TriPollar/gi, "Tri Pollar").replace(/GENEO/g, "Geneo").replace(/\bSCS\b/g, "esse ci esse")
        .replace(/[«»"]/g, "").replace(/\s+/g, " ").trim();
    },
    /* Sceglie la voce italiana più naturale disponibile (neurali/online/premium prima delle voci compatte) */
    bestVoice() {
      const vs = (G.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => /^it([-_]|$)/i.test(v.lang));
      if (!vs.length) return null;
      const score = v => { const n = v.name.toLowerCase(); let sc = 0;
        if (/natural|neural|online/.test(n)) sc += 50; if (/premium|enhanced|migliorata|siri/.test(n)) sc += 40; if (/google/.test(n)) sc += 25;
        if (/elsa|isabella|federica|paola|alice|silvia|giulia|chiara|female|donna/.test(n)) sc += 15; if (/luca|cosimo|diego|male|uomo/.test(n)) sc -= 10;
        if (/compact/.test(n)) sc -= 20; if (!v.localService) sc += 5; return sc; };
      return vs.sort((x, y) => score(y) - score(x))[0];
    },
    /* Parla a frasi, con piccole pause, ritmo calmo e naturale. Non è qualità ElevenLabs: è la voce italiana del browser. */
    speak(text) {
      return new Promise(res => { if (!G.speechSynthesis) return res();
        const parts = browserVoice.prep(text).match(/[^.!?;]+[.!?;]?/g) || []; const chunks = parts.map(x => x.trim()).filter(Boolean);
        const v = browserVoice.bestVoice(); let i = 0; const done = setTimeout(res, 60000);
        const next = () => { if (i >= chunks.length) { clearTimeout(done); return res(); }
          const u = new SpeechSynthesisUtterance(chunks[i++]); u.lang = "it-IT"; if (v) u.voice = v; u.rate = 0.97; u.pitch = 1.04; u.volume = 1;
          u.onend = () => setTimeout(next, /[?]$/.test(u.text) ? 260 : 170); u.onerror = () => next(); speechSynthesis.speak(u); };
        next(); });
    }
  };
  G.AI = { AGENT_ID, textSession, voiceSession, browserVoice };
})(window);
