import type { Request, Response } from "express";
import { z } from "zod";
import { createContactSchema, updateContactSchema } from "./contacts.schema.ts";
import * as contactsService from "./contacts.service.ts";

const getId = (req: Request) => z.uuid("شناسه معتبر نیست").parse(req.params.id);

export async function list(_req: Request, res: Response) {
  res.json(await contactsService.listContacts(res.locals.userId));
}

export async function create(req: Request, res: Response) {
  const input = createContactSchema.parse(req.body);
  res.status(201).json(await contactsService.createContact(res.locals.userId, input));
}

export async function update(req: Request, res: Response) {
  const input = updateContactSchema.parse(req.body);
  res.json(await contactsService.updateContact(res.locals.userId, getId(req), input));
}

export async function remove(req: Request, res: Response) {
  await contactsService.deleteContact(res.locals.userId, getId(req));
  res.status(204).end();
}