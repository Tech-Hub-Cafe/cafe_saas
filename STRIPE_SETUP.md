# Quick Stripe Setup Guide

## 1. Get Stripe Keys

### Option A: Using Stripe CLI (Recommended for Development)

```bash
# Login to Stripe (opens browser)
stripe login

# Get your keys
stripe keys list

# For webhooks, run this in a separate terminal:
stripe listen --forward-to localhost:3000/payments/webhook
# This will give you a webhook secret (whsec_...)
```

### Option B: From Stripe Dashboard

1. Go to https://dashboard.stripe.com/test/apikeys
2. Copy **Publishable key** (starts with `pk_test_`)
3. Copy **Secret key** (starts with `sk_test_` - click "Reveal test key")

## 2. Set Environment Variables

### Backend (.env)
```bash
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY_HERE
STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET_HERE
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_PUBLISHABLE_KEY_HERE
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## 3. Run Database Migration

```bash
psql -U postgres -d cafe_saas -f database/migrations/add-order-payments.sql
```

Or using Docker:
```bash
docker exec -i cafe_saas_db psql -U postgres -d cafe_saas < database/migrations/add-order-payments.sql
```

## 4. Install Frontend Dependencies

```bash
cd frontend
npm install
```

This will install:
- `@stripe/stripe-js`
- `@stripe/react-stripe-js`

## 5. Start Development Servers

### Terminal 1: Backend
```bash
cd backend
npm run start:dev
```

### Terminal 2: Frontend
```bash
cd frontend
npm run dev
```

### Terminal 3: Stripe Webhook Forwarding (Development)
```bash
stripe listen --forward-to localhost:3000/payments/webhook
```

Keep this running to forward Stripe events to your local server.

## 6. Test Payment Flow

1. Visit customer ordering page: `http://localhost:3001/order/your-tenant-slug`
2. Add items to cart
3. Click "Checkout"
4. Use test card: `4242 4242 4242 4242`
   - Any future expiry date
   - Any 3-digit CVC
   - Any ZIP code
5. Complete payment
6. Verify order status is "paid" in admin panel

## Test Cards

- ✅ **Success:** `4242 4242 4242 4242`
- ❌ **Decline:** `4000 0000 0000 0002`
- 🔒 **3D Secure:** `4000 0025 0000 3155`

## Troubleshooting

### "Stripe not configured" error
- Check environment variables are set
- Restart backend server after adding .env

### Webhook not receiving events
- Ensure `stripe listen` is running
- Check webhook secret matches in .env
- Verify webhook endpoint is accessible

### Payment fails
- Check browser console for errors
- Verify Stripe keys are correct
- Check network tab for API calls

### Database errors
- Ensure migration ran successfully
- Check database connection
- Verify table exists: `order_payments`

## Production Setup

When moving to production:

1. Switch to **live** Stripe keys (starts with `pk_live_` and `sk_live_`)
2. Configure webhook endpoint in Stripe Dashboard:
   - Settings → Webhooks
   - Add endpoint: `https://yourdomain.com/payments/webhook`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`, `payment_intent.canceled`
   - Copy webhook signing secret
3. Update production environment variables
4. Test with real card (small amount)

---

For more details, see `STRIPE_INTEGRATION.md`

