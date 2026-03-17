import { sanitizeSlug } from './utils';

type AmpTokenResponse = { sessionID: string };

type CreateInstanceInput = {
  discordUsername: string;
  serverType: string;
  ramGb: number;
  version: string;
};

async function ampRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const baseUrl = process.env.AMP_BASE_URL;
  if (!baseUrl) throw new Error('AMP_BASE_URL missing');

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {})
    },
    cache: 'no-store'
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`AMP API error (${response.status}): ${body}`);
  }

  return response.json() as Promise<T>;
}

export async function loginAmp() {
  const username = process.env.AMP_USERNAME;
  const password = process.env.AMP_PASSWORD;

  if (!username || !password) throw new Error('AMP credentials missing');

  const data = await ampRequest<AmpTokenResponse>('/API/Core/Login', {
    method: 'POST',
    body: JSON.stringify({ username, password, token: '', rememberMe: false })
  });

  return data.sessionID;
}

function choosePort() {
  const min = Number(process.env.AMP_PORT_POOL_MIN ?? 25565);
  const max = Number(process.env.AMP_PORT_POOL_MAX ?? 25665);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export async function createAmpInstance(input: CreateInstanceInput) {
  const sessionId = await loginAmp();
  const port = choosePort();
  const displayName = `${input.discordUsername}-${input.serverType}-${port}`;
  const internalName = sanitizeSlug(displayName);

  const templateId = process.env.AMP_TEMPLATE_ID;
  if (!templateId) throw new Error('AMP_TEMPLATE_ID missing');

  const result = await ampRequest<{ InstanceID: string }>('/API/ADSModule/CreateInstance', {
    method: 'POST',
    body: JSON.stringify({
      SESSIONID: sessionId,
      FriendlyName: displayName,
      InstanceName: internalName,
      TargetADSInstance: 'ADS01',
      Module: templateId,
      Port: port,
      MemoryMB: input.ramGb * 1024,
      ReleaseStream: input.version
    })
  });

  return {
    ampInstanceId: result.InstanceID,
    displayName,
    internalName,
    port
  };
}

export async function controlAmpInstance(instanceId: string, action: 'start' | 'stop' | 'restart') {
  const sessionId = await loginAmp();
  const endpointMap = {
    start: '/API/ADSModule/StartInstance',
    stop: '/API/ADSModule/StopInstance',
    restart: '/API/ADSModule/RestartInstance'
  } as const;

  await ampRequest(endpointMap[action], {
    method: 'POST',
    body: JSON.stringify({ SESSIONID: sessionId, InstanceID: instanceId })
  });
}
