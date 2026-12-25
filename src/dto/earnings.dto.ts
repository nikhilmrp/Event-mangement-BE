export interface MyEarningEventDto {
  event_id: number;
  event_name: string;
  client_name: string;
  // Commission for agents, payout for vendors.
  amount: number;
}

export interface MyEarningsResponseDto {
  profile_id: number;
  total_earnings: number;
  completed_events: number;
  events: MyEarningEventDto[];
}

export interface EarningsListItemDto {
  profile_id: number;
  user_id: number;
  name: string;
  email: string | null;
  phone: string;
  business_name?: string;
  total_earnings: number;
  completed_events: number;
}
