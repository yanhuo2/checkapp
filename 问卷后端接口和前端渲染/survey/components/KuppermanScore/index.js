// miniapp/components/KuppermanScore/index.js
Component({
  properties: {
    initialData: {
      type: Object,
      value: {}
    }
  },

  data: {
    formData: {
      hot_flash_sweating: null, // Changed key, init null
      sensory_disturbance: null, // New key, init null
      insomnia: null, // Init null
      irritability: null, // Changed key, init null
      depression_suspicion: null, // Changed key, init null
      vertigo: null, // Changed key, init null
      fatigue: null, // New key, init null
      bone_joint_pain: null, // New key, init null
      headache: null, // Init null
      palpitation: null, // Init null
      formication: null, // New key, init null
      urinary_tract_infection: null, // Changed key, init null
      sexual_quality_change: null // Changed key, init null
    },
    labels: {
      less_then: "<"
    }
  },

  methods: {
    getFormData() {
      // Validate all fields are filled
      // Validation logic needs update based on new keys
      
      const missingItems = [];
      const symptomNames = {
        hot_flash_sweating: '潮热及出汗',
        sensory_disturbance: '感觉障碍',
        insomnia: '失眠',
        irritability: '易激动',
        depression_suspicion: '抑郁及疑心',
        vertigo: '眩晕',
        fatigue: '疲乏',
        bone_joint_pain: '骨关节痛',
        headache: '头痛',
        palpitation: '心悸',
        formication: '皮肤蚁走感',
        urinary_tract_infection: '泌尿系感染',
        sexual_quality_change: '性生活质量改变'
      };
      
      Object.entries(this.data.formData).forEach(([key, value]) => {
        if (value === null || value === undefined) {
          missingItems.push(symptomNames[key]);
        }
      });

      if (missingItems.length > 0) {
        wx.showToast({
          title: `请完成以下评分项: ${missingItems.join('、')}`,
          icon: 'none'
        });
        throw new Error(`未完成评分项: ${missingItems.join(',')}`);
      }

      // Log the data being transmitted
      // console.log("Transmitting KuppermanScore data:", this.data.formData);

      return this.data.formData;
    },

    setFormData(data) {
      // console.log("Inside KuppermanScore.setFormData");
      // console.log("Received data:", data);
      
      // Map API field names to component field names
      // Map API field names (assuming they match new keys) to component field names
      const newData = {
        formData: {
          hot_flash_sweating: data.hot_flash_sweating != null ? data.hot_flash_sweating.toString() : null,
          sensory_disturbance: data.sensory_disturbance != null ? data.sensory_disturbance.toString() : null,
          insomnia: data.insomnia != null ? data.insomnia.toString() : null,
          irritability: data.irritability != null ? data.irritability.toString() : null,
          depression_suspicion: data.depression_suspicion != null ? data.depression_suspicion.toString() : null,
          vertigo: data.vertigo != null ? data.vertigo.toString() : null,
          fatigue: data.fatigue != null ? data.fatigue.toString() : null,
          bone_joint_pain: data.bone_joint_pain != null ? data.bone_joint_pain.toString() : null,
          headache: data.headache != null ? data.headache.toString() : null,
          palpitation: data.palpitation != null ? data.palpitation.toString() : null,
          formication: data.formication != null ? data.formication.toString() : null,
          urinary_tract_infection: data.urinary_tract_infection != null ? data.urinary_tract_infection.toString() : null,
          sexual_quality_change: data.sexual_quality_change != null ? data.sexual_quality_change.toString() : null
        }
      };
      
      // console.log("Mapped data:", newData);

      // console.log("Setting new data:", newData);
      this.setData(newData, () => {
        this.triggerEvent('formDataChange', { detail: newData });
        // console.log("Data set and view updated successfully");
      });
    },

    handleScoreChange(e) {
      const { symptom } = e.currentTarget.dataset;
      const value = e.detail.value;
      
      this.setData({
        [`formData.${symptom}`]: value
      });
    }
  },

  ready() {
    if (this.data.initialData) {
      this.setData({ formData: this.data.initialData });
    }
  }
});
