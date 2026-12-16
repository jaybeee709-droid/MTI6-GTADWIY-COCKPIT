// Wave 93 provider-chain: KEY_STORED to STAR_ROUTING_AUTHORIZED chain, DeepSeek excluded, names only. Execution DISABLED.
export const WAVE93_PROVIDER_CHAIN = { wave:93, execution:'DISABLED', canExecute:false, runtime:'NOT_ACTIVATED', note:'KEY_STORED to STAR_ROUTING_AUTHORIZED chain, DeepSeek excluded, names only' } as const;
export function wave93Verdict(input?: {claim?:string}) { return { ok: input?.claim!=='LIVE' && input?.claim!=='EXECUTED', state:'RECORDED_ONLY' }; }
