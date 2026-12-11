import { defineConfig } from '@neon/config/v1';

export default defineConfig({
  // Declare your Neon services here
  auth: false,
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
        RESEND_SCHEDULE_TO: {
          value: process.env.RESEND_SCHEDULE_TO,
          required: false,
        },
      },
    },
  },
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) {
      // Default branch: no overrides, uses project defaults
      return {};
    }
    if (!branch.exists) {
      // New non-default branches: auto-expire
      // Run `neon checkout <name>` to create a new branch with these settings
      return { ttl: '7d' };
    }
    // Existing branch: no changes
    return {};
  },
});
