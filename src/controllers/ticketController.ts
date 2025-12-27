/// <reference path="../types/express/index.d.ts" />

import { Request, Response } from 'express';
import Ticket from '../models/Ticket';

export const listTickets = async (req: Request, res: Response) => {
  try {
    const tickets = await Ticket.find({ event: req.params.eventId });
    res.status(200).json({
      status: 'success',
      data: {
        tickets,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err,
    });
  }
};

export const getTicket = async (req: Request, res: Response) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    res.status(200).json({
      status: 'success',
      data: {
        ticket,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err,
    });
  }
};

export const createTicket = async (req: Request, res: Response) => {
  try {
    const newTicket = await Ticket.create({
      ...req.body,
      event: req.params.eventId,
    });
    res.status(201).json({
      status: 'success',
      data: {
        ticket: newTicket,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err,
    });
  }
};

export const updateTicket = async (req: Request, res: Response) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({
      status: 'success',
      data: {
        ticket,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err,
    });
  }
};

export const deleteTicket = async (req: Request, res: Response) => {
  try {
    await Ticket.findByIdAndDelete(req.params.id);
    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err,
    });
  }
};
