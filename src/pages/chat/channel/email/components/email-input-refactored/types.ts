export type EmailFormValues = {
  to: string;
  cc?: string;
  // bcc?: string;
  subject: string;
  message: string;
  privateNote?: string;
};
