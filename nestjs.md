### nestjs 迁移初始命令：

@/server.js @/init_db.js @/src/ @/views/ @/public/ @/static/ @/my_app.sqlite

下面是你要完成的任务：

要将项目整体重构成 nestjs，

你了解当前项目情况以后，完成重构。

创建 nestjs 文件夹，'cd nestjs; nest new .' 。后续所有操作先执行 cd nestjs。 并将新项目放置在 nestjs 下面。所有相关的安装包也放置在  nestjs 文件夹下。后续所有的文件操作也都在 nestjs 文件夹操作。不要在当前目录操作

创建项目之后，先根据 init_db.js 了解一下数据库结构。将 my_app.sqlite 考入到 nestjs，并将其设置为要连接的数据库。

然后根据 src/ 目录下的 Class_XXX 开头的文件，列出源项目的类，

然后根据现有的类构建 module XXX, 

然后根据 src/Router 下以 router.js 为结尾的路由 和 server.js 构建 nestjs 对应 module 的 XXX 的路由。

所有文件都构建好了之后再执行 nest build。在执行 nest build 之前，不要修复路径错误，忽略所有的路径错误。

你需要先列一个计划的步骤，然后按步骤执行。软件安装一律采用 yarn。




### 新建任务后，进行重构

@/server.js @/init_db.js @/src/ @/views/ @/public/ @/static/ 

下面是你要完成的任务：

要将项目整体重构成 nestjs，

你了解当前项目情况以后，完成重构。

项目已经创建在 nestjs 文件夹下，后续所有操作先执行 cd nestjs。 并将新项目放置在 nestjs 下面。所有相关的安装包也放置在  nestjs 文件夹下。后续所有的文件操作也都在 nestjs 文件夹操作。不要在当前目录操作。


创建项目之后，先根据 init_db.js 了解一下数据库结构。

然后根据 src/ 目录下的 Class_XXX 开头的文件，列出源项目的类，

然后根据现有的类构建 module XXX, 

然后根据 src/Router 下以 router.js 为结尾的路由 和 server.js 构建 nestjs 对应 module 的 XXX 的路由。

所有文件都构建好了之后再执行 nest build。在执行 nest build 之前，不要修复路径错误，忽略所有的路径错误。

你需要先列一个计划的步骤，然后按步骤执行。软件安装一律采用 yarn。

任务已经进行到了一半。目前npm build报错。了解一下 nestjs 项目的重构进度，修复错误，然后继续重构。


#### 持续进行

列出 src/ 下 其他 Class_XX.js,
列出 nestjs/src 下已经 创建的 module.
对于为创建 module 的 Class_XX，进行创建，重构。
对于已经有  module 的 Class_XX，根据 Class_XX.js 检查 controller 和 service.

需要使用 NestJS CLI 的 nest 命令来生成模块，而不是 yarn generate。
不要创建 DTO。
删除文件前必须通过用户确认。
删除文件前必须通过用户确认。
删除文件前必须通过用户确认。


### 分模块创建，更新

@/init_db.js

根据数据库文件，和 类文件，进行 nestjs 项目转化重构。

src/Class_Advice_Module.js

对应路由文件: 
src/Router/advice_module_router.js

根据 init_db.js 文件正常对应的 entities.
将类文件和路由文件转换成 nestjs 的 module，controller，service。 
其中 service 要完成 Class 中的类函数。
其中 controller 要完成 路由文件的路由。

并生成 spec 测试用例
放置在 nestjs/src/advice-module 下。

如果对应的文件已经创建，做更新处理。
创建完成后，使用 cd nestjs;yarn test --testPathPattern=xxx 进行用例测试。

所有操作都需要在 nestjs 下进行。 cd nestjs; 
nestjs 目录下已经安装了 @nestjs/typeorm typeorm sqlite3。


### 只有 Class 无路由的文件

@/init_db.js

根据数据库文件，和 类文件，进行 nestjs 项目转化重构。

src/Class_Advice.js

对应路由文件: 
src/Router/advice_router.js


根据 init_db.js 文件检查对应的 entities，进行创建或更新。
将类文件和路由文件转换成 nestjs 的 module，controller，service。 
其中 service 要完成 Class 中的类函数。

并生成 spec 测试用例
放置在 nestjs/src/advice 下。

如果对应的文件已经创建，做更新处理。并生成 controller.spec, service.spec。
创建完成后，使用 cd nestjs;yarn test --testPathPattern=xxx 进行用例测试。

所有操作都需要在 nestjs 下进行。 cd nestjs; 
nestjs 目录下已经安装了 @nestjs/typeorm typeorm sqlite3。


2025.01.02：未完成的路由是：

checkin_data_router.js
checkin_router.js
login_router.js
section_router.js
wechat_motion_router.js
