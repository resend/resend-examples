import { defineConfig } from '@neon/config/v1';

export default defineConfig({
  functions: {
    resendemail: {
      name: 'Send email with Resend',
      source: './functions/resendemail/index.ts',
      env: {
        RESEND_API_KEY: { value: process.env.RESEND_API_KEY, required: true },
        RESEND_FROM: { value: process.env.RESEND_FROM, required: true },
        RESEND_FUNCTION_TOKEN: {
          value: process.env.RESEND_FUNCTION_TOKEN,
          required: true,
        },
      },
    },
  },
});
