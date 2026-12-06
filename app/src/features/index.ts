import type { FastifyInstance } from 'fastify';
import { registerAccountsRoutes } from './accounts/routes';
import { registerEventsRoutes } from './events/routes';
import { registerTicketsRoutes } from './tickets/routes';
import { registerPartnerRoutes } from './partner/routes';
import { registerCheckinRoutes } from './checkin/routes';
import { registerDashboardSection } from './dashboard/service';

export function registerFeatures(app: FastifyInstance): void {
  registerAccountsRoutes(app);
  registerEventsRoutes(app);
  registerTicketsRoutes(app);
  registerPartnerRoutes(app);
  registerCheckinRoutes(app);
  registerDashboardSection();
}
