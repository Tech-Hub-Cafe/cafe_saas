import { RawBodyRequest } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { ConfigService } from '@nestjs/config';
export declare class PaymentsWebhookController {
    private paymentsService;
    private configService;
    constructor(paymentsService: PaymentsService, configService: ConfigService);
    handleWebhook(signature: string, req: RawBodyRequest<Request>): Promise<{
        received: boolean;
    }>;
}
