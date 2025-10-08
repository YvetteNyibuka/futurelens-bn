import { Request, Response } from "express";

const hello = (_req: Request, res: Response) => {
  res.json({ message: "FutureLens backend is alive" });
};

export default { hello };
