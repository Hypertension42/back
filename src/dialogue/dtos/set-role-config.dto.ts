import { IsString, IsUUID, IsNotEmpty, MinLength } from 'class-validator';

export class SetRoleConfigDto {
  @IsString()
  @IsNotEmpty({ message: '用户ID不能为空' })
  @MinLength(1, { message: '用户ID不能为空' })
  userId: string;

  @IsString()
  @IsNotEmpty({ message: '角色ID不能为空' })
  @MinLength(1, { message: '角色ID不能为空' })
  activeRoleId: string;

  constructor(userId?: string, activeRoleId?: string) {
    this.userId = userId || '';
    this.activeRoleId = activeRoleId || '';
  }
}