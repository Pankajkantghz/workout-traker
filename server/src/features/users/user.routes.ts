import { Router, Request, Response } from "express";

const router: ReturnType<typeof Router> = Router();
// GET /api/users
router.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    data: [],
    message: "Users list endpoint ready",
  });
});

// GET /api/users/:id
router.get("/:id", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    data: { id: req.params.id },
  });
});

// POST /api/users
router.post("/", (req: Request, res: Response) => {
  res.status(201).json({
    success: true,
    data: req.body,
    message: "User created",
  });
});

// PATCH /api/users/:id
router.patch("/:id", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    data: { id: req.params.id, ...req.body },
    message: "User updated",
  });
});

// DELETE /api/users/:id
router.delete("/:id", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: `User ${req.params.id} deleted`,
  });
});

export default router;
