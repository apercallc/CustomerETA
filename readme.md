# CustomerETA

CustomerETA is a SaaS platform that helps service businesses automatically notify customers about upcoming appointments, pickups, deliveries, and scheduled visits.

Businesses can connect their calendar or dispatch system and send customers notifications by text, email, or both.

## How It Works

1. A business creates an account.
2. The business connects a calendar or dispatch tool.
3. Customer and appointment information is imported.
4. The business chooses when notifications should be sent.
5. CustomerETA automatically sends the notifications.
6. Delivery status and customer responses appear in the dashboard.

## Features

* Customer and contact management
* Text notifications with Twilio
* Email notifications with Resend
* Text only, email only, or both
* Google Calendar integration
* Microsoft Outlook integration
* CSV schedule imports
* API and webhook support
* Custom message templates
* Appointment confirmations
* Reschedule requests
* Delivery and failure tracking
* Team accounts and permissions
* Subscription billing
* Notification usage tracking

## Example Notifications

CustomerETA can send notifications when:

* An appointment is scheduled
* A visit is coming tomorrow
* A driver is on the way
* A technician is delayed
* A schedule changes
* A visit is canceled
* A service is completed
* A service could not be completed

## Who It Is For

CustomerETA can be used by:

* Waste and recycling companies
* Oil pickup companies
* HVAC businesses
* Plumbers
* Electricians
* Pest-control companies
* Cleaning companies
* Landscaping companies
* Delivery companies
* Maintenance companies
* Mobile service providers
* Inspection companies

## Recommended Technology

* Next.js
* TypeScript
* PostgreSQL
* Redis
* Twilio
* Resend
* Stripe
* Google Calendar API
* Microsoft Graph API
* Railway

## Basic Architecture

```text
Calendar or Dispatch Tool
          |
          v
      CustomerETA
          |
   +------+------+
   |             |
   v             v
 Text Message   Email
   |             |
   +------+------+
          |
          v
 Customer Response and Delivery Status
```

## MVP

The first version should include:

* User registration and login
* Business accounts
* Stripe subscriptions
* Customer management
* Google Calendar integration
* CSV schedule imports
* Twilio text messages
* Resend emails
* Day-before reminders
* Schedule-change notifications
* Confirmation links
* Delivery-status dashboard
* Duplicate-message prevention

## Environment Variables

```env
DATABASE_URL=
REDIS_URL=

AUTH_SECRET=
APP_URL=

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

RESEND_API_KEY=
RESEND_FROM_EMAIL=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

MICROSOFT_CLIENT_ID=
MICROSOFT_CLIENT_SECRET=
```

## Local Development

```bash
npm install
npm run dev
```

## Product Goal

> Connect your schedule and automatically keep customers informed through text and email.

## License

Proprietary software. All rights reserved.
