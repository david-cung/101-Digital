import { ApiProperty } from '@nestjs/swagger';

export class UserProfileDto {
  @ApiProperty({ example: 'ad1e0902-1928-4345-b513-60c86c94fc91' })
  id!: string;

  @ApiProperty({ example: 'reviewer@simpleinvoice.local' })
  email!: string;

  @ApiProperty({ example: 'SimpleInvoice Reviewer' })
  fullname!: string;
}

export class LoginResponseDto {
  @ApiProperty()
  accessToken!: string;

  @ApiProperty({ example: 3600 })
  expiresIn!: number;

  @ApiProperty({ type: UserProfileDto })
  user!: UserProfileDto;
}
