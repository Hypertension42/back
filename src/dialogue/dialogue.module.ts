import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// 导入实体
import { User } from '../entities/user.entity';
import { DialogueRecord } from '../entities/dialogue-record.entity';

// 导入服务
import { DialogueService } from './dialogue.service';
import { UserRoleService } from '../services/user-role.service';

// 导入控制器
import { DialogueController } from './dialogue.controller';

// 导入API连接器模块
import { ApiConnectorModule } from '../api-connector/api-connector.module';

@Module({
  imports: [
    // 注册实体
    TypeOrmModule.forFeature([User, DialogueRecord]),
    // 导入API连接器模块
    ApiConnectorModule,
  ],
  controllers: [DialogueController],
  providers: [
    DialogueService,
    UserRoleService, // 用户角色服务
  ],
  exports: [DialogueService], // 导出服务供其他模块使用
})
export class DialogueModule {}