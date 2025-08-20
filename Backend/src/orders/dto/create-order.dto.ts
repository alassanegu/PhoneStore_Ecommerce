import { IsObject, IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateOrderDto {
  @IsObject()
  billingAddress: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };

  @IsObject()
  paymentMethod: {
    id: string;
    type: 'card' | 'paypal' | 'apple_pay' | 'google_pay';
    name: string;
    icon: string;
  };

  @IsOptional()
  @IsNumber()
  shipping?: number;

  @IsOptional()
  @IsNumber()
  tax?: number;

  @IsOptional()
  @IsString()
  transactionId?: string;
}