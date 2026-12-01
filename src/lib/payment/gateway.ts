export interface Gateway {
  sandbox: boolean;
  request(i: { amountToman: number; description: string; callbackUrl: string; mobile?: string }): Promise<{ authority: string; payUrl: string }>;
  verify(i: { authority: string; amountToman: number }): Promise<{ ok: boolean; refId?: string }>;
}
