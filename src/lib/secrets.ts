/**
 * Secrets provider interface.
 * All secret reads in the application go through getSecret().
 * Nothing else reads process.env directly.
 *
 * SECRETS_PROVIDER=env    => reads from environment variables (dev)
 * SECRETS_PROVIDER=aws-secrets-manager => reads from AWS Secrets Manager (prod, stubbed)
 */

export interface SecretsProvider {
  get(key: string): string;
}

class EnvSecretsProvider implements SecretsProvider {
  get(key: string): string {
    const value = process.env[key];
    if (!value) {
      throw new Error(
        `Secret "${key}" not found in environment. Add it to .env.local (dev) or your secrets store.`
      );
    }
    return value;
  }
}

class AwsSecretsManagerProvider implements SecretsProvider {
  get(_key: string): string {
    // Phase 2+: wire in @aws-sdk/client-secrets-manager here.
    // The secret ARN comes from process.env.AWS_SECRET_ARN (set by infra, not in code).
    throw new Error(
      "AWS Secrets Manager provider is not yet implemented. Set SECRETS_PROVIDER=env for local development."
    );
  }
}

function buildProvider(): SecretsProvider {
  const providerName = process.env.SECRETS_PROVIDER ?? "env";
  switch (providerName) {
    case "env":
      return new EnvSecretsProvider();
    case "aws-secrets-manager":
      return new AwsSecretsManagerProvider();
    default:
      throw new Error(`Unknown SECRETS_PROVIDER: "${providerName}". Valid values: env, aws-secrets-manager`);
  }
}

let _provider: SecretsProvider | null = null;

export function getSecret(key: string): string {
  if (!_provider) {
    _provider = buildProvider();
  }
  return _provider.get(key);
}
