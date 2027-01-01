import type { Request, Response } from "express";
import { getId } from "../../lib/request.ts";
import { createPurchaseSchema, listPurchasesSchema } from "./purchases.schema.ts";
import * as purchasesService from "./purchases.service.ts";

export async function list(req: Request, res: Response) {
  const { contactId } = listPurchasesSchema.parse(req.query);
  res.json(await purchasesService.listPurchases(res.locals.userId, contactId));
}

export async function create(req: Request, res: Response) {
  const input = createPurchaseSchema.parse(req.body);
  res.status(201).json(await purchasesService.createPurchase(res.locals.userId, input));
}

export async function remove(req: Request, res: Response) {
  await purchasesService.removePurchase(res.locals.userId, getId(req));
  res.status(204).end();
}

export async function listCustomers(_req: Request, res: Response) {
  res.json(await purchasesService.listCustomers(res.locals.userId));
}