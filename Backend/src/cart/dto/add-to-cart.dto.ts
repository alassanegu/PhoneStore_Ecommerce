import { IsString, IsNumber, IsPositive } from 'class-validator';

export class AddToCartDto {
  @IsString()
  phoneId: string;

  @IsNumber()
  @IsPositive()
  quantity: number;

  @IsString()
  selectedColor: string;
}