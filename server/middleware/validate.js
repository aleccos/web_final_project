// Checks req.body against a zod schema before the route runs.
// Use it like this: router.post('/', validate(itemSchema), async (req, res) => { ... });
export function validate(schema) {
  return function checkBody(req, res, next) {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      // Send back the first problem zod found, for example "Title is required"
      return res.status(400).json({ error: result.error.issues[0].message });
    }
    // Keep only the cleaned values zod returned
    req.body = result.data;
    next();
  };
}
