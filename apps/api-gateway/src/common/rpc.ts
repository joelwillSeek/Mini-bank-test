import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';

/** Send a message to a microservice and wait up to 5s for the reply. */
export function rpc<T = unknown>(client: ClientProxy, pattern: { readonly cmd: string }, data: unknown) {
  return firstValueFrom(client.send<T>(pattern, data).pipe(timeout(5000)));
}
