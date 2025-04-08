#!/bin/bash

# 定义颜色
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 数据库连接信息
DB_USER=""
DB_PASSWORD=""
DB_NAME=""
DB_HOST="localhost"

# 迁移目录
MIGRATIONS_DIR="$(pwd)"

# 显示帮助信息
show_help() {
  echo "用法: $0 [选项]"
  echo "选项:"
  echo "  -u, --user       MySQL用户名"
  echo "  -p, --password   MySQL密码"
  echo "  -d, --database   数据库名称"
  echo "  -h, --host       数据库主机 (默认: localhost)"
  echo "  -t, --test       仅测试模式，不执行实际迁移"
  echo "  --help           显示帮助信息"
}

# 解析命令行参数
while [[ $# -gt 0 ]]; do
  case $1 in
    -u|--user)
      DB_USER="$2"
      shift 2
      ;;
    -p|--password)
      DB_PASSWORD="$2"
      shift 2
      ;;
    -d|--database)
      DB_NAME="$2"
      shift 2
      ;;
    -h|--host)
      DB_HOST="$2"
      shift 2
      ;;
    -t|--test)
      TEST_MODE=1
      shift
      ;;
    --help)
      show_help
      exit 0
      ;;
    *)
      echo -e "${RED}错误: 未知参数 $1${NC}"
      show_help
      exit 1
      ;;
  esac
done

# 检查必要参数
if [ -z "$DB_USER" ] || [ -z "$DB_PASSWORD" ] || [ -z "$DB_NAME" ]; then
  echo -e "${RED}错误: 请提供数据库用户名、密码和数据库名${NC}"
  show_help
  exit 1
fi

# MySQL连接命令
MYSQL_CMD="mysql -u$DB_USER -p$DB_PASSWORD -h$DB_HOST $DB_NAME"

# 测试数据库连接
echo -e "${YELLOW}测试数据库连接...${NC}"
if ! $MYSQL_CMD -e "SELECT 1" > /dev/null 2>&1; then
  echo -e "${RED}错误: 无法连接到数据库${NC}"
  exit 1
fi
echo -e "${GREEN}数据库连接成功!${NC}"

# 备份数据库
BACKUP_FILE="backup_$(date +%Y%m%d%H%M%S).sql"
echo -e "${YELLOW}备份数据库到 $BACKUP_FILE...${NC}"
if ! mysqldump -u$DB_USER -p$DB_PASSWORD -h$DB_HOST $DB_NAME > "$BACKUP_FILE" 2>/dev/null; then
  echo -e "${RED}警告: 数据库备份失败，继续操作将没有备份，是否继续? (y/n)${NC}"
  read -r answer
  if [[ "$answer" != "y" ]]; then
    echo "迁移已取消"
    exit 1
  fi
else
  echo -e "${GREEN}数据库备份成功!${NC}"
fi

# 如果是测试模式，仅执行测试脚本
if [ ! -z "$TEST_MODE" ]; then
  echo -e "${YELLOW}测试模式: 执行迁移测试脚本...${NC}"
  $MYSQL_CMD < "$MIGRATIONS_DIR/migration_test.sql"
  echo -e "${GREEN}测试完成!${NC}"
  exit 0
fi

# 确认执行实际迁移
echo -e "${YELLOW}警告: 即将执行数据库迁移操作，此操作不可撤销。${NC}"
echo -e "${YELLOW}请确认是否继续? (y/n)${NC}"
read -r answer
if [[ "$answer" != "y" ]]; then
  echo "迁移已取消"
  exit 1
fi

# 执行迁移脚本
echo -e "${YELLOW}开始执行迁移...${NC}"

# 1. 执行医院表结构创建脚本
if [ -f "$MIGRATIONS_DIR/../hospital_data_migration.sql" ]; then
  echo -e "${YELLOW}执行医院表结构创建脚本...${NC}"
  $MYSQL_CMD < "$MIGRATIONS_DIR/../hospital_data_migration.sql"
  
  if [ $? -ne 0 ]; then
    echo -e "${RED}医院表结构创建失败!${NC}"
    exit 1
  fi
  echo -e "${GREEN}医院表结构创建成功!${NC}"
fi

# 2. 执行Customer表修改脚本
echo -e "${YELLOW}执行Customer表修改脚本...${NC}"
$MYSQL_CMD < "$MIGRATIONS_DIR/alter-customer-table.sql"

if [ $? -ne 0 ]; then
  echo -e "${RED}Customer表修改失败!${NC}"
  exit 1
fi
echo -e "${GREEN}Customer表修改成功!${NC}"

# 3. 清理data_source表(如需要)
echo -e "${YELLOW}是否需要删除旧的data_source表? (y/n)${NC}"
read -r answer
if [[ "$answer" == "y" ]]; then
  echo -e "${YELLOW}正在检查data_source表的依赖关系...${NC}"
  
  # 检查外键依赖
  DEPENDENCIES=$($MYSQL_CMD -e "
    SELECT TABLE_NAME, COLUMN_NAME
    FROM information_schema.KEY_COLUMN_USAGE
    WHERE REFERENCED_TABLE_NAME = 'data_source'
    AND CONSTRAINT_SCHEMA = '$DB_NAME';" 2>/dev/null)
  
  if [ ! -z "$DEPENDENCIES" ]; then
    echo -e "${RED}警告: 以下表仍然依赖data_source表:${NC}"
    echo "$DEPENDENCIES"
    echo -e "${YELLOW}请确认是否继续删除? (y/n)${NC}"
    read -r confirm
    if [[ "$confirm" != "y" ]]; then
      echo "取消删除data_source表"
    else
      echo -e "${YELLOW}删除data_source表...${NC}"
      $MYSQL_CMD -e "DROP TABLE IF EXISTS data_source;"
      echo -e "${GREEN}data_source表已删除!${NC}"
    fi
  else
    echo -e "${YELLOW}未发现依赖关系，删除data_source表...${NC}"
    $MYSQL_CMD -e "DROP TABLE IF EXISTS data_source;"
    echo -e "${GREEN}data_source表已删除!${NC}"
  fi
fi

echo -e "${GREEN}数据库迁移完成!${NC}"
exit 0 