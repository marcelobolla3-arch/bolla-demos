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
    "L'agente ElevenLabs non è raggiungibile in questo momento. Riprova tra qualche secondo." : (reason || "Connessione non riuscita");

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

  G.AI = { AGENT_ID, textSession };
})(window);
