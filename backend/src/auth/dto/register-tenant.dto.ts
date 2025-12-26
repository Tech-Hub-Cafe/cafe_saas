import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

export class RegisterTenantDto {
  @IsString()
  @MinLength(2)
  cafe_name: string;

  @IsEmail()
  owner_email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsString()
  owner_first_name?: string;

  @IsOptional()
  @IsString()
  owner_last_name?: string;
}

