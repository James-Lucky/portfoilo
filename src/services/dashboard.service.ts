import type { IDashboardMetric, IRecentUpdateItem, IChartDataPoint, TAnalyticsRange } from "@/types/PagesTypes";
import { request } from "./request";

type Ranking = { _id:string; total:number };
type Traffic = {views:number; visitors:number; points:IChartDataPoint[]; projects:Ranking[]; articles:Ranking[]};
export interface Dashboard {
  metrics: IDashboardMetric[];
  recent: IRecentUpdateItem[];
  activity: Record<TAnalyticsRange, Traffic>;
}
export const getDashboardData = () => request<Dashboard>("dashboard");
