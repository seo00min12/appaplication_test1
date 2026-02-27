export interface DeviceColor {
  colorName: string;
  imageUrl: string;
}

export interface Device {
  id: string;
  name: string;
  basePrice: number;
  colors: DeviceColor[];
}

export interface Quote {
  id: string;
  createdAt: number;
  title: string;
  
  // Input fields
  deviceName: string;
  brand?: string;
  selectedDeviceId?: string;
  selectedColorName?: string;
  selectedStorage?: string;
  msrp: number;
  carrier: string;
  planName: string;
  planMonthly: number;
  contractMonths: number;
  isChoiceDiscount: boolean;
  officialSubsidy: number;
  extraSubsidy: number;
  paybackCash: number;
  cardDiscount: number;
  bundleDiscount: number;
  promoDiscount: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
