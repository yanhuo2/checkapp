const app = getApp();
const config = app.globalData.config;

Page({

  data: {
    isLoading: false,
    userInfo: null,
    userId: null
  },

  onCheckUser(e) {
    const { phone, name } = e.detail;
    this.checkCustomerExists(name, phone);
  },
  onShow() {
    // // 检查缓存中是否有用户信息
    // const phoneNumber = wx.getStorageSync('phoneNumber');
    // const userName = wx.getStorageSync('userName');
    // const user_id = wx.getStorageSync('userId');
    // console.log('survey page cached phoneNumber:', phoneNumber);
    // console.log('survey page cached userName:', userName);
    
    // let retryCount = 0;
    // const maxRetries = 5;
    
    // const updateBasicInfo = () => {
    //   // console.log(`updateBasicInfo attempt ${retryCount + 1}/${maxRetries}`);
    //   const basicInfoComponent = this.selectComponent('#basicInfo');
      
    //   if (basicInfoComponent) {
    //     basicInfoComponent.setData({
    //       formData: {
    //         name: userName,
    //         phone: phoneNumber
    //       }
    //     });
    //     this.checkCustomerExists(userName, phoneNumber);
    //   } else {
    //     retryCount++;
    //     if (retryCount < maxRetries) {
    //       setTimeout(updateBasicInfo, 200);
    //     } else {
    //       console.error('Failed to find basicInfoComponent after', maxRetries, 'attempts');
    //       wx.showToast({
    //         title: '加载表单失败，请稍后重试',
    //         icon: 'none'
    //       });
    //     }
    //   }
    // };
    
    // updateBasicInfo();

  },


  onLoad() {
    // 检查缓存中是否有用户信息
    const phoneNumber = wx.getStorageSync('phoneNumber');
    const userName = wx.getStorageSync('userName');
    const user_id = wx.getStorageSync('userId');
    
    const updateBasicInfo = () => {
      const basicInfoComponent = this.selectComponent('#basicInfo');
      if (basicInfoComponent) {
        basicInfoComponent.setData({
          formData: {
            name: userName,
            phone: phoneNumber
          }
        });
        this.checkCustomerExists(userName, phoneNumber);
      } else {
        setTimeout(updateBasicInfo, 100);
      }
    };
    
    updateBasicInfo();
  },

  async checkCustomerExists(name, phone) {
    // console.log('checkCustomerExists called with:', {name, phone});
    try {
      await wx.request({
        url: `${config.apiBaseUrl}/api/check-customer`,
        method: 'POST',
        sslVerify: false,
        enableHttp2: false,
        data: { name, phone },
        success: (res) => {
          // console.log('checkCustomerExists response:', res);
          if (res.statusCode === 200) {
            if (res.data && res.data.exists) {
              console.log('Customer exists, id:', res.data.id);
              wx.showToast({
                title: '加载数据',
                icon: 'success',
                duration: 2000
              });
              this.setData({ userId: res.data.id });
              this.fetchUserById(res.data.id);
            } else {
              // console.log('Customer does not exist yet');
              wx.showToast({
                title: '新用户，请填写问卷',
                icon: 'none',
                duration: 2000
              });
            }
          } else {
            console.error('Unexpected status code:', res.statusCode);
            wx.showToast({
              title: '服务器返回异常',
              icon: 'none',
              duration: 2000
            });
          }
        },
        fail: (err) => {
          console.error('Request failed:', err);
          wx.showToast({
            title: '网络请求失败',
            icon: 'none',
            duration: 2000
          });
        }
      });
    } catch (error) {
      console.error('检查客户失败:', error);
      wx.showToast({
        title: '检查客户失败，请重试',
        icon: 'none',
        duration: 2000
      });
    }
  },

  async fetchUserById(userId) {
    try {
      const response = await wx.request({
        url: `${config.apiBaseUrl}/api/users/${userId}`,
        method: 'GET',
        sslVerify: false,
        enableHttp2: false,
        success: (res) => {
          const userInfo = res.data;
          console.log("userInfo: ", userInfo);
          if (userInfo) {
            // Prepare full user info with all fields
            const fullUserInfo = {
              name: userInfo.name || '',
              phone: userInfo.phone || '',
              birth_date: userInfo.birth_date ? new Date(userInfo.birth_date).toISOString().split('T')[0] : '',
              height: userInfo.height || '',
              weight: userInfo.weight || '',
              waist: userInfo.waist || '',
              menarche_age: userInfo.menarche_age || null, // Add menarche_age
              parity: userInfo.parity || null, // Add parity
              has_mirena: userInfo.has_mirena || null,
              mirena_placement_date: userInfo.mirena_placement_date || null,
              detail: {
                is_menopause: userInfo.is_menopause !== undefined ? userInfo.is_menopause : null,
                last_period_date: userInfo.last_period_date ? new Date(userInfo.last_period_date).toISOString().split('T')[0] : null,
                cycle_disorder: userInfo.cycle_disorder || null,
                disorder_frequency: userInfo.disorder_frequency || null,
                cycle_length: userInfo.cycle_length || null,
                period_length: userInfo.period_length || null,
                menstrual_volume: userInfo.menstrual_volume || null,
                menopause_duration: userInfo.menopause_duration || null,
                want_resume_menstruation: userInfo.want_resume_menstruation || null,
                menstrual_notes: userInfo.menstrual_notes || null,
                hot_flash_sweating: userInfo.hot_flash_sweating || null,
                sensory_disturbance: userInfo.sensory_disturbance || null,
                insomnia: userInfo.insomnia || null,
                irritability: userInfo.irritability || null,
                depression_suspicion: userInfo.depression_suspicion || null,
                vertigo: userInfo.vertigo || null,
                fatigue: userInfo.fatigue || null,
                bone_joint_pain: userInfo.bone_joint_pain || null,
                headache: userInfo.headache || null,
                palpitation: userInfo.palpitation || null,
                formication: userInfo.formication || null,
                urinary_tract_infection: userInfo.urinary_tract_infection || null,
                sexual_quality_change: userInfo.sexual_quality_change || null,
                uterus_removed: userInfo.uterus_removed || null,
                breast_benign_lesions: userInfo.breast_benign_lesions || null,
                uterine_fibroids: userInfo.uterine_fibroids || null,
                endometriosis: userInfo.endometriosis || null,
                endometrial_hyperplasia: userInfo.endometrial_hyperplasia || null,
                gallstones: userInfo.gallstones || null,
                epilepsy: userInfo.epilepsy || null,
                migraine: userInfo.migraine || null,
                asthma: userInfo.asthma || null,
                meningioma: userInfo.meningioma || null,
                lupus: userInfo.lupus || null,
                hypertension: userInfo.hypertension || null,
                diabetes: userInfo.diabetes || null,
                rheumatoid_arthritis: userInfo.rheumatoid_arthritis || null,
                porphyria: userInfo.porphyria || null,
                otosclerosis: userInfo.otosclerosis || null,
                unexplained_vaginal_bleeding: userInfo.unexplained_vaginal_bleeding || null,
                breast_cancer: userInfo.breast_cancer || null,
                ovarian_cancer: userInfo.ovarian_cancer || null,
                endometrial_cancer: userInfo.endometrial_cancer || null,
                other_cancer: userInfo.other_cancer || null,
                thrombosis_family_history: userInfo.thrombosis_family_history || null,
                thrombosis: userInfo.thrombosis || null,
                breast_cancer_family_history: userInfo.breast_cancer_family_history || null,
                menopause_genital_dryness: userInfo.menopause_genital_dryness || null,
                menopause_genital_burning: userInfo.menopause_genital_burning || null,
                menopause_genital_irritation: userInfo.menopause_genital_irritation || null,
                menopause_urinary_frequency: userInfo.menopause_urinary_frequency || null,
                menopause_urinary_urgency: userInfo.menopause_urinary_urgency || null,
                menopause_urinary_pain: userInfo.menopause_urinary_pain || null,
                uterine_sarcoma: userInfo.uterine_sarcoma || null,
                ovarian_removed: userInfo.ovarian_removed || null,
                hyperlipidemia: userInfo.hyperlipidemia || null,
                fragility_fracture: userInfo.fragility_fracture || null,
                other_disease: userInfo.other_disease || null,
                other_disease_value: userInfo.other_disease_value || null,
                current_medication: userInfo.current_medication || null
              }
            };

            this.handleUserInfoUpdate(fullUserInfo);
          }
        }
      });
    } catch (error) {
      console.error('获取用户信息失败:', error);
      wx.showToast({
        title: '获取用户信息失败，请重试',
        icon: 'none',
        duration: 2000
      });
    }
  },

  handleUserInfoUpdate(info) {


    if (this.selectComponent('#basicInfo')) {
      const basicInfoComponent = {
        name: info.name,
        phone: info.phone,
        birth_date: info.birth_date,
        height: info.height,
        weight: info.weight,
        waist: info.waist,
        menarche_age: info.menarche_age,
        parity: info.parity,
        has_mirena: info.has_mirena,
        mirena_placement_date: info.mirena_placement_date
    };
      this.selectComponent('#basicInfo').setFormData(basicInfoComponent);
    }

    // console.log("Received user info update:", info);
    const menstrualData = {
      is_menopause: info.detail?.is_menopause !== undefined ? info.detail.is_menopause : null,
      last_period_date: info.detail?.last_period_date || null,
      cycle_disorder: info.detail?.cycle_disorder || null,
      disorder_frequency: info.detail?.disorder_frequency || null,
      cycle_length: info.detail?.cycle_length || null,
      period_length: info.detail?.period_length || null,
      menstrual_volume: info.detail?.menstrual_volume || null,
      menopause_duration: info.detail?.menopause_duration || null,
      want_resume_menstruation: info.detail?.want_resume_menstruation || null,
      menstrual_notes: info.detail?.menstrual_notes || null
    };

    this.setData({
      userInfo: info,
      menstrualInitialData: menstrualData
    }, () => {
      // Update all components consistently using this.selectComponent
      if (this.selectComponent('#menstrualSurvey')) {
        this.selectComponent('#menstrualSurvey').setFormData(menstrualData);
      }

      if (this.selectComponent('#kuppermanScore')) {
        const kuppermanData = {
          hot_flash_sweating: info.detail?.hot_flash_sweating || null,
          sensory_disturbance: info.detail?.sensory_disturbance || null,
          insomnia: info.detail?.insomnia || null,
          irritability: info.detail?.irritability || null,
          depression_suspicion: info.detail?.depression_suspicion || null,
          vertigo: info.detail?.vertigo || null,
          fatigue: info.detail?.fatigue || null,
          bone_joint_pain: info.detail?.bone_joint_pain || null,
          headache: info.detail?.headache || null,
          palpitation: info.detail?.palpitation || null,
          formication: info.detail?.formication || null,
          urinary_tract_infection: info.detail?.urinary_tract_infection || null,
          sexual_quality_change: info.detail?.sexual_quality_change || null
        };
        this.selectComponent('#kuppermanScore').setFormData(kuppermanData);
      }

      if (this.selectComponent('#otherDiseases')) {
        const otherDiseasesData = {
          uterus_removed: info.detail?.uterus_removed || null,
          breast_benign_lesions: info.detail?.breast_benign_lesions || null,
          uterine_fibroids: info.detail?.uterine_fibroids || null,
          endometriosis: info.detail?.endometriosis || null,
          endometrial_hyperplasia: info.detail?.endometrial_hyperplasia || null,
          gallstones: info.detail?.gallstones || null,
          epilepsy: info.detail?.epilepsy || null,
          migraine: info.detail?.migraine || null,
          asthma: info.detail?.asthma || null,
          meningioma: info.detail?.meningioma || null,
          lupus: info.detail?.lupus || null,
          hypertension: info.detail?.hypertension || null,
          diabetes: info.detail?.diabetes || null,
          rheumatoid_arthritis: info.detail?.rheumatoid_arthritis || null,
          porphyria: info.detail?.porphyria || null,
          otosclerosis: info.detail?.otosclerosis || null,
          unexplained_vaginal_bleeding: info.detail?.unexplained_vaginal_bleeding || null,
          breast_cancer: info.detail?.breast_cancer || null,
          ovarian_cancer: info.detail?.ovarian_cancer || null,
          endometrial_cancer: info.detail?.endometrial_cancer || null,
          other_cancer: info.detail?.other_cancer || null,
          thrombosis_family_history: info.detail?.thrombosis_family_history || null,
          thrombosis: info.detail?.thrombosis || null,
          breast_cancer_family_history: info.detail?.breast_cancer_family_history || null,
          menopause_genital_dryness: info.detail?.menopause_genital_dryness !== undefined ? info.detail.menopause_genital_dryness : null,
          menopause_genital_burning: info.detail?.menopause_genital_burning !== undefined ? info.detail.menopause_genital_burning : null,
          menopause_genital_irritation: info.detail?.menopause_genital_irritation !== undefined ? info.detail.menopause_genital_irritation : null,
          menopause_urinary_frequency: info.detail?.menopause_urinary_frequency !== undefined ? info.detail.menopause_urinary_frequency : null,
          menopause_urinary_urgency: info.detail?.menopause_urinary_urgency !== undefined ? info.detail.menopause_urinary_urgency : null,
          menopause_urinary_pain: info.detail?.menopause_urinary_pain !== undefined ? info.detail.menopause_urinary_pain : null,
          uterine_sarcoma: info.detail?.uterine_sarcoma || null,
          ovarian_removed: info.detail?.ovarian_removed || null,
          hyperlipidemia: info.detail?.hyperlipidemia || null,
          fragility_fracture: info.detail?.fragility_fracture || null,
          other_disease: info.detail?.other_disease || null,
          other_disease_value: info.detail?.other_disease_value || null,
          current_medication: info.detail?.current_medication || null
        };
        this.selectComponent('#otherDiseases').setFormData(otherDiseasesData);
      }
    });
  },

  async handleSubmit(e) {
    this.setData({ isLoading: true });

    try {
      // 获取表单数据
      const basicInfoComponent = this.selectComponent('#basicInfo');
      const menstrualComponent = this.selectComponent('#menstrualSurvey');
      const kuppermanComponent = this.selectComponent('#kuppermanScore');
      const diseasesComponent = this.selectComponent('#otherDiseases');
      
      if (!basicInfoComponent || !menstrualComponent || !kuppermanComponent || !diseasesComponent) {
        throw new Error('表单组件加载失败');
      }

      const basicInfo = basicInfoComponent.getFormData?.() || {};
      const menstrualData = menstrualComponent.getFormData?.() || {};
      const kuppermanData = kuppermanComponent.getFormData?.() || {};
      const otherDiseases = diseasesComponent.getFormData?.() || {};

      // 验证表单数据
      if (!basicInfo || Object.keys(basicInfo).length === 0) {
        throw new Error('基本信息不能为空');
      }

      // 准备并提交调查问卷数据
      const surveyData = {
        user_id: this.data.userId,
        ...basicInfo,
        ...menstrualData,
        ...kuppermanData,
        ...otherDiseases
      };
      console.log("提交报表：", surveyData)
      await new Promise((resolve, reject) => {
        wx.request({
          url: `${config.apiBaseUrl}/api/survey-responses`,
          method: 'POST',
          sslVerify: false,
          enableHttp2: false,
          data: surveyData,
          header: {
            'Content-Type': 'application/json'
          },
          success: (res) => {
            if (res.data.success && res.data) {
              wx.showToast({
                title: '表单提交成功',
                icon: 'success',
                duration: 1000,
                mask: true
              });
              wx.setStorageSync('token', res.data.token);
              wx.setStorageSync('phoneNumber', res.data.phoneNumber);
              wx.setStorageSync('userName', res.data.userName);
              wx.setStorageSync('userId', res.data.userId);
              setTimeout(() => {
                wx.showToast({
                  title: '请等待客服联系',
                  icon: 'success',
                  duration: 3000,
                  mask: true
                });
              }, 1000);
              setTimeout(() => {
                wx.switchTab({
                  url: '/pages/flowchart/flowchart'
                });
              }, 3000);
              resolve();
            } else {
              console.log(res)
              reject(new Error('表单提交失败'));
            }
          },
          fail: (err) => {
            console.error('Request failed:', err);
            reject(err);
          }
        });
      });

    } catch (error) {
      console.error('Form submission error:', error);
      wx.showToast({
        title: error.message || '表单提交失败，请稍后重试',
        icon: 'none',
        duration: 2000
      });
    } finally {
      this.setData({ isLoading: false });
    }
  }
});
