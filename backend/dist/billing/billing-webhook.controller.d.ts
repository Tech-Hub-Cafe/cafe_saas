import { RawBodyRequest } from '@nestjs/common';
import { BillingService } from './billing.service';
import { ConfigService } from '@nestjs/config';
export declare class BillingWebhookController {
    private billingService;
    private configService;
    constructor(billingService: BillingService, configService: ConfigService);
    handleWebhook(signature: string, req: RawBodyRequest<Request>): Promise<{
        received: boolean;
    }>;
}
