// 数据管理模块 - 整合所有数据源
class DataManager {
    constructor() {
        this.customers = [];
        this.questionnaires = [];
        this.medicalExams = [];
        this.initialized = false;
    }

    // 初始化数据
    init() {
        if (this.initialized) return;
        
        // 加载基础客户数据
        this.loadCustomerData();
        
        // 加载问卷数据
        this.loadQuestionnaireData();
        
        // 加载体检数据
        this.loadMedicalExamData();
        
        // 合并数据
        this.mergeData();
        
        this.initialized = true;
        console.log('数据管理器初始化完成');
    }

    // 加载客户基础数据
    async loadCustomerData() {
        try {
            const response = await fetch('/customer');
            if (response.ok) {
                const customers = await response.json();
                this.customers = customers || [];
            } else {
                console.error('加载客户数据失败:', response.status);
                this.customers = [];
            }
        } catch (error) {
            console.error('API调用失败:', error);
            this.customers = [];
        }
    }

    // 加载问卷数据
    loadQuestionnaireData() {
        if (typeof questionnaireData !== 'undefined' && questionnaireData.healthQuestionnaires) {
            this.questionnaires = [...questionnaireData.healthQuestionnaires];
        }
    }

    // 加载体检数据
    loadMedicalExamData() {
        if (typeof medicalExamData !== 'undefined' && medicalExamData.medicalExams) {
            this.medicalExams = [...medicalExamData.medicalExams];
        }
    }

    // 合并数据到客户记录中
    mergeData() {
        this.customers.forEach(customer => {
            // 合并问卷数据
            const customerQuestionnaires = this.questionnaires.filter(q => q.customerId === customer.id);
            if (customerQuestionnaires.length > 0) {
                customer.detailedQuestionnaires = customerQuestionnaires;
            }

            // 合并体检数据
            const customerExams = this.medicalExams.filter(e => e.customerId === customer.id);
            if (customerExams.length > 0) {
                customer.detailedMedicalExams = customerExams;
            }
        });
    }

    // 获取所有客户
    getAllCustomers() {
        this.init();
        return this.customers;
    }

    // 根据ID获取客户
    getCustomerById(id) {
        this.init();
        return this.customers.find(customer => customer.id === id);
    }

    // 获取客户的详细问卷数据
    getCustomerQuestionnaires(customerId) {
        this.init();
        return this.questionnaires.filter(q => q.customerId === customerId);
    }

    // 获取客户的详细体检数据
    getCustomerMedicalExams(customerId) {
        this.init();
        return this.medicalExams.filter(e => e.customerId === customerId);
    }

    // 获取问卷详情
    getQuestionnaireDetails(questionnaireId) {
        this.init();
        return this.questionnaires.find(q => q.questionnaireId === questionnaireId);
    }

    // 获取体检详情
    getMedicalExamDetails(examId) {
        this.init();
        return this.medicalExams.find(e => e.examId === examId);
    }

    // 添加新客户
    addCustomer(customer) {
        this.init();
        const newId = Math.max(...this.customers.map(c => c.id)) + 1;
        customer.id = newId;
        this.customers.push(customer);
        return customer;
    }

    // 添加新问卷
    addQuestionnaire(questionnaire) {
        this.init();
        this.questionnaires.push(questionnaire);
        
        // 更新客户的问卷列表
        const customer = this.getCustomerById(questionnaire.customerId);
        if (customer) {
            if (!customer.detailedQuestionnaires) {
                customer.detailedQuestionnaires = [];
            }
            customer.detailedQuestionnaires.push(questionnaire);
        }
        
        return questionnaire;
    }

    // 添加新体检记录
    addMedicalExam(exam) {
        this.init();
        this.medicalExams.push(exam);
        
        // 更新客户的体检记录列表
        const customer = this.getCustomerById(exam.customerId);
        if (customer) {
            if (!customer.detailedMedicalExams) {
                customer.detailedMedicalExams = [];
            }
            customer.detailedMedicalExams.push(exam);
        }
        
        return exam;
    }

    // 搜索功能
    searchCustomers(keyword) {
        this.init();
        if (!keyword) return this.customers;
        
        return this.customers.filter(customer => 
            customer.name.includes(keyword) ||
            customer.phone.includes(keyword) ||
            customer.idCard.includes(keyword) ||
            customer.email.includes(keyword)
        );
    }

    // 统计功能
    getStatistics() {
        this.init();
        return {
            totalCustomers: this.customers.length,
            totalQuestionnaires: this.questionnaires.length,
            totalMedicalExams: this.medicalExams.length,
            averageAge: Math.round(this.customers.reduce((sum, c) => sum + c.age, 0) / this.customers.length),
            genderDistribution: {
                male: this.customers.filter(c => c.gender === '男').length,
                female: this.customers.filter(c => c.gender === '女').length
            }
        };
    }

    // 导出数据
    exportData() {
        this.init();
        return {
            customers: this.customers,
            questionnaires: this.questionnaires,
            medicalExams: this.medicalExams,
            exportTime: new Date().toISOString()
        };
    }
}

// 创建全局数据管理器实例
const dataManager = new DataManager();

// 兼容性函数 - 保持与现有代码的兼容性
function getSampleData() {
    return {
        customers: dataManager.getAllCustomers()
    };
}

// 导出数据管理器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DataManager, dataManager };
} 