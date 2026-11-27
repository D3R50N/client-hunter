export const DEVIA_SCHOOL_URL = (
  process.env.NEXT_PUBLIC_DEVIA_SCHOOL_URL || 'https://devia.school'
).replace(/\/$/, '');

export const EXPECTED_TOOL = 'CLIENT_HUNTER';

export interface ExternalUserInfo {
  name: string;
  email: string;
  tool: string;
  eligible: boolean;
}

export interface VerifyKeyResult {
  ok: boolean;
  user?: ExternalUserInfo;
  error?: string;
}

export async function verifyExternalApiKey(apiKey: string): Promise<VerifyKeyResult> {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    return { ok: false, error: 'Veuillez renseigner une clé API.' };
  }

  try {
    const res = await fetch(`${DEVIA_SCHOOL_URL}/api/external/verify-key`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        apiKey: trimmed,
        tool: EXPECTED_TOOL,
      }),
    });

    let data: Partial<ExternalUserInfo> & { error?: string; message?: string } = {};
    try {
      data = await res.json();
    } catch {
      // Non-JSON response
    }

    if (!res.ok) {
      return {
        ok: false,
        error: data.error || data.message || `Clé API invalide (HTTP ${res.status}).`,
      };
    }

    const user: ExternalUserInfo = {
      name: data.name || 'Utilisateur',
      email: data.email || '',
      tool: data.tool || '',
      eligible: Boolean(data.eligible),
    };

    if (user.tool !== EXPECTED_TOOL) {
      return {
        ok: false,
        user,
        error: "Cette clé API n'est pas associée à l'outil Client Hunter.",
      };
    }

    if (!user.eligible) {
      return {
        ok: false,
        user,
        error: "Accès refusé : vous n'êtes pas éligible à l'outil Client Hunter.",
      };
    }

    return { ok: true, user };
  } catch {
    return {
      ok: false,
      error: 'Impossible de contacter devia.school pour vérifier la clé API.',
    };
  }
}
