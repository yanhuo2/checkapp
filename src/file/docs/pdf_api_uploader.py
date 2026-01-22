#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
PDF信息提取并上传到API
提取姓名和订单号，然后调用API接口上传
支持日志记录和失败重试
"""

import os
import re
import pdfplumber
import requests
from typing import Dict, Optional, List
import json
from upload_logger import UploadLogger


class PDFAPIUploader:
    """PDF信息提取并上传到API"""
    
    def __init__(self, api_url: str, log_file: str = "upload_log.json"):
        """
        初始化上传器
        
        Args:
            api_url: API接口地址
            log_file: 日志文件路径
        """
        self.api_url = api_url
        self.logger = UploadLogger(log_file)
        
        # 订单号正则表达式（12位数字，格式如：202512230022）
        self.order_code_pattern = re.compile(r'\b(\d{12})\b')
        
        # 姓名关键词
        self.name_keywords = [
            '姓名', '姓 名', '患者', '体检人', '被检者', '检查人',
            '受检者', '病人', '客户', '会员'
        ]
        
        # 常见姓氏（扩展版，包含更多姓氏）
        self.common_surnames = set([
            '王', '李', '张', '刘', '陈', '杨', '黄', '赵', '周', '吴',
            '徐', '孙', '朱', '马', '胡', '郭', '林', '何', '高', '梁',
            '郑', '罗', '宋', '谢', '唐', '韩', '曹', '许', '邓', '萧',
            '冯', '曾', '程', '蔡', '彭', '潘', '袁', '于', '董', '余',
            '苏', '叶', '吕', '魏', '蒋', '田', '杜', '丁', '沈', '姜',
            '范', '江', '傅', '钟', '卢', '汪', '戴', '崔', '任', '陆',
            '廖', '姚', '方', '金', '邱', '夏', '谭', '韦', '贾', '邹',
            '石', '熊', '孟', '秦', '阎', '薛', '侯', '雷', '白', '龙',
            '段', '郝', '孔', '邵', '史', '毛', '常', '万', '顾', '赖',
            '武', '康', '贺', '严', '尹', '钱', '施', '牛', '洪', '龚',
            # 补充更多姓氏
            '华', '柯', '肖', '葛', '温', '盛', '左', '辛', '管', '祝',
            '包', '宁', '关', '查', '向', '柳', '甘', '景', '鲁', '童',
            '欧', '卓', '花', '房', '云', '米', '伍', '成', '阮', '费',
            '蓝', '路', '游', '辜', '吉', '饶', '刁', '占', '涂', '卜',
            '池', '滕', '印', '单', '鄂', '桂', '闵', '欧阳', '司马', '上官',
            '诸葛', '司徒', '端木', '皇甫', '尉迟', '公孙', '慕容', '宇文'
        ])
    
    def extract_text_from_pdf(self, pdf_path: str) -> str:
        """
        从PDF提取文本
        
        Args:
            pdf_path: PDF文件路径
            
        Returns:
            提取的文本
        """
        text = ""
        try:
            with pdfplumber.open(pdf_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
        except Exception as e:
            print(f"读取PDF文件出错: {str(e)}")
        
        return text
    
    def extract_order_code(self, text: str) -> Optional[str]:
        """
        提取订单号（在联系电话下面的12位数字）
        
        Args:
            text: 文本内容
            
        Returns:
            订单号
        """
        # 先找到联系电话的位置
        phone_pattern = r'联系电话\s*[:：]?\s*(\d{11})'
        phone_match = re.search(phone_pattern, text)
        
        if phone_match:
            # 获取联系电话后面的文本
            phone_end_pos = phone_match.end()
            text_after_phone = text[phone_end_pos:phone_end_pos + 200]  # 取后面200个字符
            
            # 在联系电话后面查找12位数字
            order_match = self.order_code_pattern.search(text_after_phone)
            if order_match:
                return order_match.group(1)
        
        # 如果上面的方法没找到，尝试直接查找12位数字（以2025开头的）
        all_matches = self.order_code_pattern.findall(text)
        for match in all_matches:
            if match.startswith('202'):  # 订单号通常以年份开头
                return match
        
        return None
    
    def extract_name(self, text: str) -> Optional[str]:
        """
        提取姓名
        
        Args:
            text: 文本内容
            
        Returns:
            姓名
        """
        # 方法1: 基于关键词提取（处理"姓 名"这种带空格的情况）
        for keyword in self.name_keywords:
            # 查找关键词后面的内容，支持空格分隔
            # 例如: "姓 名 郭建保" 或 "姓名 郭建保" 或 "姓名: 郭建保"
            pattern = rf'{keyword}\s*[:：]?\s*([^\s\n]{{2,4}})'
            match = re.search(pattern, text)
            
            if match:
                name = match.group(1)
                # 验证是否为有效姓名
                if self._is_valid_name(name):
                    return name
        
        # 方法2: 特殊处理"姓 名 X X"格式（每个字之间都有空格）
        # 匹配: "姓 名 黄 英" -> "黄英"
        # 使用[^\n]确保不跨行匹配
        pattern = r'姓\s+名\s+([\u4e00-\u9fff])(?:\s+([\u4e00-\u9fff]))?(?:\s+([\u4e00-\u9fff]))?(?:\s+([\u4e00-\u9fff]))?(?=\s|$|\n)'
        match = re.search(pattern, text)
        if match:
            # 组合所有匹配的字符（最多4个字）
            name_chars = [g for g in match.groups() if g]
            # 限制最多4个字，并且排除常见后缀
            name = ''.join(name_chars[:4])
            # 移除常见的称谓后缀
            for suffix in ['先生', '女士', '小姐', '医生', '护士', '性别']:
                if name.endswith(suffix):
                    name = name[:-len(suffix)]
            # 再次检查，确保不包含"性"、"别"等非姓名字符
            if '性' in name or '别' in name or '男' in name or '女' in name:
                # 只保留第一个和第二个字符（通常是姓名）
                name = name_chars[0] + (name_chars[1] if len(name_chars) > 1 else '')
            if len(name) >= 2 and (self._is_valid_name(name) or self._is_valid_name_loose(name)):
                return name
        
        # 方法3: 特殊处理"姓 名"格式（字之间有空格）
        # 匹配: "姓 名 郭建保"
        pattern = r'姓\s+名\s+([^\s\n]{2,4})'
        match = re.search(pattern, text)
        if match:
            name = match.group(1)
            if self._is_valid_name(name):
                return name
        
        # 方法4: 尝试更宽松的匹配（不验证姓氏）
        # 当严格匹配失败时，尝试提取任何看起来像姓名的中文字符
        for keyword in self.name_keywords:
            pattern = rf'{keyword}\s*[:：]?\s*([\u4e00-\u9fff]{{2,4}})'
            match = re.search(pattern, text)
            
            if match:
                name = match.group(1)
                # 使用更宽松的验证
                if self._is_valid_name_loose(name):
                    return name
        
        return None
    
    def _is_valid_name(self, name: str) -> bool:
        """
        验证是否为有效的中文姓名（严格模式）
        
        Args:
            name: 候选姓名
            
        Returns:
            是否有效
        """
        if not name or len(name) < 2 or len(name) > 4:
            return False
        
        # 检查是否都是中文字符
        if not all('\u4e00' <= char <= '\u9fff' for char in name):
            return False
        
        # 检查第一个字符是否为常见姓氏（支持复姓）
        is_valid_surname = False
        # 先检查复姓
        if len(name) >= 3:
            two_char_surname = name[:2]
            if two_char_surname in self.common_surnames:
                is_valid_surname = True
        # 再检查单姓
        if not is_valid_surname and name[0] in self.common_surnames:
            is_valid_surname = True
        
        if not is_valid_surname:
            return False
        
        # 排除一些常见的非人名词汇
        exclude_words = {'医院', '科室', '检查', '报告', '正常', '异常', '建议', '单位'}
        if name in exclude_words:
            return False
        
        return True
    
    def _is_valid_name_loose(self, name: str) -> bool:
        """
        验证是否为有效的中文姓名（宽松模式，不验证姓氏）
        
        Args:
            name: 候选姓名
            
        Returns:
            是否有效
        """
        if not name or len(name) < 2 or len(name) > 4:
            return False
        
        # 检查是否都是中文字符
        if not all('\u4e00' <= char <= '\u9fff' for char in name):
            return False
        
        # 排除一些常见的非人名词汇
        exclude_words = {
            '医院', '科室', '检查', '报告', '正常', '异常', '建议', '单位',
            '体检', '健康', '中心', '门诊', '住院', '病房', '诊断', '治疗',
            '医生', '护士', '主任', '科长', '部门', '日期', '时间', '编号',
            '男性', '女性', '年龄', '性别', '身高', '体重', '血压', '心率'
        }
        if name in exclude_words:
            return False
        
        return True
    
    def extract_info(self, pdf_path: str) -> Dict:
        """
        从PDF提取信息
        
        Args:
            pdf_path: PDF文件路径
            
        Returns:
            包含姓名和订单号的字典
        """
        print(f"正在提取信息: {os.path.basename(pdf_path)}")
        
        # 提取文本
        text = self.extract_text_from_pdf(pdf_path)
        
        if not text:
            print("  [X] 无法从PDF中提取文本")
            return {}
        
        # 提取姓名和订单号
        customer_name = self.extract_name(text)
        order_code = self.extract_order_code(text)
        
        result = {
            'customerName': customer_name,
            'orderCode': order_code,
            'filename': os.path.basename(pdf_path)
        }
        
        # 打印提取结果
        if customer_name:
            print(f"  [OK] 姓名: {customer_name}")
        else:
            print(f"  [X] 未找到姓名")
        
        if order_code:
            print(f"  [OK] 订单号: {order_code}")
        else:
            print(f"  [X] 未找到订单号")
        
        return result
    
    def upload_to_api(self, pdf_path: str, customer_name: str, order_code: str) -> Dict:
        """
        上传PDF文件和信息到API（multipart/form-data格式）
        
        Args:
            pdf_path: PDF文件路径
            customer_name: 客户姓名
            order_code: 订单号
            
        Returns:
            API响应结果
        """
        try:
            # 准备文件
            with open(pdf_path, 'rb') as f:
                files = {
                    'file': (os.path.basename(pdf_path), f, 'application/pdf')
                }
                
                # 准备表单数据（直接作为表单字段，不是JSON）
                form_data = {
                    'type': 'review',
                    'customerName': customer_name,
                    'orderCode': order_code
                }
                
                print(f"\n正在上传到API: {self.api_url}")
                print(f"  - 文件: {os.path.basename(pdf_path)}")
                print(f"  - type: review")
                print(f"  - customerName: {customer_name}")
                print(f"  - orderCode: {order_code}")
                
                # 禁用代理（避免本地请求被代理拦截）
                proxies = {
                    'http': None,
                    'https': None,
                }
                
                # 发送POST请求（multipart/form-data格式）
                response = requests.post(
                    self.api_url,
                    files=files,
                    data=form_data,
                    proxies=proxies,
                    timeout=30
                )
                
                print(f"  - 响应状态码: {response.status_code}")
                if response.text:
                    print(f"  - 响应内容: {response.text[:500]}")
                
                # 检查响应
                if response.status_code in (200, 201):
                    print(f"  [OK] 上传成功!")
                    try:
                        response_data = response.json()
                    except:
                        response_data = {'raw': response.text}
                    
                    return {
                        'success': True,
                        'status_code': response.status_code,
                        'response': response_data
                    }
                else:
                    print(f"  [X] 上传失败! 状态码: {response.status_code}")
                    return {
                        'success': False,
                        'status_code': response.status_code,
                        'error': f"HTTP {response.status_code}: {response.text}"
                    }
        
        except requests.exceptions.RequestException as e:
            print(f"  [X] 请求错误: {str(e)}")
            return {
                'success': False,
                'error': str(e)
            }
        except Exception as e:
            print(f"  [X] 上传出错: {str(e)}")
            import traceback
            traceback.print_exc()
            return {
                'success': False,
                'error': str(e)
            }
    
    def process_pdf(self, pdf_path: str, retry_count: int = 0) -> Dict:
        """
        处理单个PDF文件：提取信息并上传
        
        Args:
            pdf_path: PDF文件路径
            retry_count: 重试次数
            
        Returns:
            处理结果
        """
        print("\n" + "="*80)
        
        # 检查是否已成功上传
        if self.logger.is_uploaded(pdf_path):
            print(f"[跳过] {os.path.basename(pdf_path)} 已成功上传")
            return {
                'success': True,
                'skipped': True,
                'info': {'filename': os.path.basename(pdf_path)}
            }
        
        # 提取信息
        info = self.extract_info(pdf_path)
        
        if not info.get('customerName') or not info.get('orderCode'):
            error_msg = '信息提取不完整'
            print(f"\n  [X] {error_msg}，跳过上传")
            
            # 记录失败日志
            self.logger.log_failure(
                pdf_path,
                info.get('customerName'),
                info.get('orderCode'),
                error_msg,
                retry_count
            )
            
            return {
                'success': False,
                'error': error_msg,
                'info': info
            }
        
        # 上传到API
        result = self.upload_to_api(
            pdf_path,
            info['customerName'],
            info['orderCode']
        )
        
        result['info'] = info
        
        # 记录日志
        if result.get('success'):
            self.logger.log_success(
                pdf_path,
                info['customerName'],
                info['orderCode'],
                result.get('response')
            )
        else:
            self.logger.log_failure(
                pdf_path,
                info['customerName'],
                info['orderCode'],
                result.get('error', 'Unknown error'),
                retry_count
            )
        
        return result
    
    def process_folder(self, folder_path: str, skip_uploaded: bool = True) -> List[Dict]:
        """
        处理文件夹中的所有PDF文件
        
        Args:
            folder_path: 文件夹路径
            skip_uploaded: 是否跳过已上传的文件
            
        Returns:
            所有处理结果的列表
        """
        if not os.path.exists(folder_path):
            print(f"错误: 找不到文件夹 '{folder_path}'")
            return []
        
        # 获取所有PDF文件
        pdf_files = [
            os.path.join(folder_path, f)
            for f in os.listdir(folder_path)
            if f.lower().endswith('.pdf')
        ]
        
        if not pdf_files:
            print(f"错误: 文件夹 '{folder_path}' 中没有PDF文件")
            return []
        
        print(f"\n找到 {len(pdf_files)} 个PDF文件")
        
        # 过滤已上传的文件
        if skip_uploaded:
            files_to_process = [f for f in pdf_files if not self.logger.is_uploaded(f)]
            skipped_count = len(pdf_files) - len(files_to_process)
            if skipped_count > 0:
                print(f"跳过 {skipped_count} 个已上传的文件")
            pdf_files = files_to_process
        
        if not pdf_files:
            print("没有需要处理的文件")
            return []
        
        print(f"需要处理 {len(pdf_files)} 个文件")
        
        # 处理所有PDF
        results = []
        for pdf_path in pdf_files:
            result = self.process_pdf(pdf_path)
            results.append(result)
        
        # 打印汇总
        print("\n" + "="*80)
        print("处理汇总")
        print("="*80)
        
        success_count = sum(1 for r in results if r.get('success') and not r.get('skipped'))
        skipped_count = sum(1 for r in results if r.get('skipped'))
        fail_count = len(results) - success_count - skipped_count
        
        print(f"\n总计: {len(results)} 个文件")
        print(f"成功: {success_count} 个")
        if skipped_count > 0:
            print(f"跳过: {skipped_count} 个")
        print(f"失败: {fail_count} 个")
        
        if fail_count > 0:
            print("\n失败的文件:")
            for result in results:
                if not result.get('success') and not result.get('skipped'):
                    info = result.get('info', {})
                    print(f"  - {info.get('filename', 'Unknown')}: {result.get('error', 'Unknown error')}")
        
        return results
    
    def retry_failed(self) -> List[Dict]:
        """
        重试所有失败的文件
        
        Returns:
            处理结果列表
        """
        failed_files = self.logger.get_failed_files()
        
        if not failed_files:
            print("没有失败的文件需要重试")
            return []
        
        print(f"\n找到 {len(failed_files)} 个失败的文件")
        print("="*80)
        
        results = []
        for log_entry in failed_files:
            file_path = log_entry['file_path']
            retry_count = log_entry.get('retry_count', 0) + 1
            
            if not os.path.exists(file_path):
                print(f"\n[跳过] 文件不存在: {log_entry['filename']}")
                continue
            
            print(f"\n[重试 {retry_count}] {log_entry['filename']}")
            result = self.process_pdf(file_path, retry_count)
            results.append(result)
        
        # 打印重试汇总
        print("\n" + "="*80)
        print("重试汇总")
        print("="*80)
        
        success_count = sum(1 for r in results if r.get('success'))
        fail_count = len(results) - success_count
        
        print(f"\n总计: {len(results)} 个文件")
        print(f"成功: {success_count} 个")
        print(f"失败: {fail_count} 个")
        
        return results


def main():
    """主函数"""
    print("="*80)
    print("PDF信息提取并上传到API")
    print("="*80)
    
    # 获取API地址
    api_url = "https://hm-dyrmyy.medicheck.com.cn/file/upload"
    # api_url = "http://localhost:3000/file/upload"
    
    if not api_url:
        print("错误: API地址不能为空")
        return
    
    # 创建上传器
    uploader = PDFAPIUploader(api_url)
    
    # 显示日志摘要
    uploader.logger.print_summary()
    
    # 处理文件夹
    folder_path = "报告"
    
    skip_uploaded = 'y'
    skip_uploaded = skip_uploaded != 'n'
    
    uploader.process_folder(folder_path, skip_uploaded)
    
    print("\n处理完成!")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n程序已中断，再见!")
    except Exception as e:
        print(f"\n发生错误: {str(e)}")
        import traceback
        traceback.print_exc()
