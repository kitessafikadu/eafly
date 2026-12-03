export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  is_traveler: boolean
  traveler_rating: number
  created_at: string
  updated_at: string
}

export interface Airline {
  id: string
  name: string
  code: string
  logo_url: string | null
  created_at: string
}

export interface Flight {
  id: string
  airline_id: string
  flight_number: string
  origin: string
  destination: string
  departure_time: string
  arrival_time: string
  base_price: number
  current_price: number
  available_seats: number
  aircraft_type: string | null
  created_at: string
  updated_at: string
  airline?: Airline
}

export interface PricePrediction {
  id: string
  flight_id: string
  predicted_price: number
  prediction_date: string
  confidence_score: number | null
  factors: any
  created_at: string
}

export interface DeliveryRequest {
  id: string
  requester_id: string
  origin: string
  destination: string
  item_description: string
  item_weight: number | null
  item_dimensions: any
  compensation_amount: number | null
  delivery_type: "paid" | "voluntary"
  preferred_date: string | null
  status: "open" | "accepted" | "in_transit" | "delivered" | "cancelled"
  accepted_by?: string | null
  accepted_at?: string | null
  special_instructions: string | null
  created_at: string
  updated_at: string
  requester?: Profile
  traveler?: Profile
}

export interface TravelerOffer {
  id: string
  traveler_id: string
  flight_id: string | null
  origin: string
  destination: string
  travel_date: string
  available_capacity: number | null
  willing_to_deliver: boolean
  accepted_delivery_id: string | null
  status: "available" | "committed" | "completed"
  committed_by?: string | null
  committed_at?: string | null
  notes: string | null
  created_at: string
  updated_at: string
  traveler?: Profile
  flight?: Flight
}

export interface Booking {
  id: string
  user_id: string
  flight_id: string | null
  flight_snapshot?: Flight | null
  external_order_id?: string | null
  stripe_session_id?: string | null
  passengers?: number
  cabin_class?: string | null
  booking_reference: string
  passenger_name: string
  passenger_email: string
  passenger_phone: string | null
  seat_number: string | null
  price_paid: number
  status: "pending" | "confirmed" | "cancelled" | "completed"
  payment_status: "pending" | "paid" | "refunded"
  created_at: string
  updated_at: string
  flight?: Flight
}

export interface Review {
  id: string
  reviewer_id: string
  traveler_id: string
  delivery_request_id: string
  rating: number
  comment: string | null
  created_at: string
  reviewer?: Profile
}

export interface PriceAlert {
  id: string
  flight_id: string
  user_id: string | null
  email: string
  target_price: number
  is_active: boolean
  created_at: string
}

export interface MarketplaceMessage {
  id: string
  request_id: string | null
  offer_id: string | null
  sender_id: string
  body: string
  created_at: string
  sender?: Profile
}
