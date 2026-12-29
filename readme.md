# Resend Examples

Comprehensive examples for sending emails with [Resend](https://resend.com) across multiple languages and frameworks.

## Quick Start

Choose your language/framework and follow the setup instructions in each folder:

| Language                 | Folder                                                                      | Framework                               |
| ------------------------ | --------------------------------------------------------------------------- | --------------------------------------- |
| **Next.js (TypeScript)** | [`/nextjs-resend-examples/typescript`](/nextjs-resend-examples/typescript/) | Next.js 16, React 19                    |
| **Next.js (JavaScript)** | [`/nextjs-resend-examples/javascript`](/nextjs-resend-examples/javascript/) | Next.js 16, React 19                    |
| **PHP**                  | [`/php-resend-examples`](/php-resend-examples/)                             | Slim, Symfony                           |
| **Laravel**              | [`/laravel-resend-examples`](/laravel-resend-examples/)                     | Laravel 11                              |
| **Python**               | [`/python-resend-examples`](/python-resend-examples/)                       | Flask, FastAPI, Django                  |
| **Ruby**                 | [`/ruby-resend-examples`](/ruby-resend-examples/)                           | Sinatra, Rails                          |
| **Go**                   | [`/go-resend-examples`](/go-resend-examples/)                               | Chi, Gin                                |
| **Java**                 | [`/java-resend-examples`](/java-resend-examples/)                           | Javalin, Spring Boot                    |
| **.NET (C#)**            | [`/dotnet-resend-examples`](/dotnet-resend-examples/)                       | ASP.NET Minimal APIs, ASP.NET MVC       |
| **Rust**                 | [`/rust-resend-examples`](/rust-resend-examples/)                           | Axum                                    |
| **Elixir**               | [`/elixir-resend-examples`](/elixir-resend-examples/)                       | Phoenix                                 |
| **Express**              | [`/express-resend-examples`](/express-resend-examples/)                     | Express 5                               |
| **Hono**                 | [`/hono-resend-examples`](/hono-resend-examples/)                           | Hono                                    |
| **Bun**                  | [`/bun-resend-examples`](/bun-resend-examples/)                             | Bun.serve()                             |
| **Remix**                | [`/remix-resend-examples`](/remix-resend-examples/)                         | Remix                                   |
| **Nuxt**                 | [`/nuxt-resend-examples`](/nuxt-resend-examples/)                           | Nuxt 3                                  |
| **SvelteKit**            | [`/sveltekit-resend-examples`](/sveltekit-resend-examples/)                 | SvelteKit                               |
| **Astro**                | [`/astro-resend-examples`](/astro-resend-examples/)                         | Astro                                   |
| **RedwoodJS**            | [`/redwoodjs-resend-examples`](/redwoodjs-resend-examples/)                 | RedwoodJS                               |
| **TanStack Start**       | [`/tanstack-resend-examples`](/tanstack-resend-examples/)                   | TanStack Start                          |
| **Neon**                 | [`/neon-resend-examples`](/neon-resend-examples/)                           | Neon Functions, Managed Better Auth     |
| **e2e**                  | [`/e2e-resend-examples/typescript`](/e2e-resend-examples/typescript/)       | End to end testing with Next.js and e2e |

## Examples Included

Each language folder includes examples for:

### Sending Emails
- **Basic Send** - Simple HTML email
- **With Attachments** - File attachments (URL or base64)
- **With CID Attachments** - Inline/embedded images
- **With Templates** - Resend hosted templates
- **With React Email** - React component templates (Next.js only)
- **Scheduled Send** - Future delivery scheduling

### Forms & Server Actions
- **Contact Form** - Batch send with confirmation + notification

### Receiving Emails
- **Inbound Webhooks** - Receive and forward emails
- **Webhook Verification** - Signature validation

### Management
- **Audiences** - Contacts and segments
- **Domains** - Create and verify domains

### Advanced
- **Authentication** - Email verification with better-auth
- **Prevent Threading** - Stop Gmail conversation grouping

The e2e tests only have one example that shows how to test email verification with real email addresses.

## Getting Started

1. **Get your API key** from [resend.com/api-keys](https://resend.com/api-keys)

2. **Clone this repository**:
   ```bash
   git clone https://github.com/resend/resend-examples.git
   ```

3. **Choose your language** and follow the README in that folder

4. **Set `RESEND_API_KEY` on the server.** If the example loads a local `.env` file, copy `.env.example` and follow the setup instructions in that folder. When copying a standalone snippet, set the variable in the process that runs it. Keep the key out of source code, Git, and the browser.

5. **Run the examples** and explore!

## Resources

- [Resend Documentation](https://resend.com/docs)
- [API Reference](https://resend.com/docs/api-reference)
- [React Email](https://react.email)
- [Dashboard](https://resend.com/emails)

## Contributing

See something that could be improved? We welcome contributions! [Open an issue](https://github.com/resend/resend-examples/issues) to report a bug or suggest an improvement, or [submit a pull request](https://github.com/resend/resend-examples/pulls) with your changes.

## License

MIT
