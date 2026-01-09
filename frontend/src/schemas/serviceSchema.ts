import { z } from "zod";

const serviceSchema = z.object({
  name: z.string()
    .min(1, "Service name is required")
    .max(100, "Service name must be less than 100 characters"),
  description: z.string()
    .min(1, "Description is required")
    .max(500, "Description must be less than 500 characters"),
  price: z.number()
    .min(0, "Price cannot be negative")
    .max(100000000, "Price cannot exceed 100,000,000 VND"),  // Increased for VND
  branchId: z.string()
    .min(1, "Please select a branch"),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;

export { serviceSchema };

