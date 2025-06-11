// miniapp/components/MenstrualSurvey/index.js
Component({
  properties: {
    initialData: {
      type: Object,
      value: {},
      observer: function(newVal) {
        if (newVal && Object.keys(newVal).length > 0) {
          this.setFormData(newVal);
        }
      }
    }
  },

  data: {
    labels: {
      less_then: "<"
    },
    radioValue: null,  // Initialize radioValue
    isMenopause: null,
    lastPeriodDate: null,
    showQuestions: false,
    showDatePicker: false,
    formData: {
      cycleDisorder: null,
      disorderFrequency: null,
      cycleLength: null,
      periodLength: null,
      menstrualVolume: null,
      menopauseDuration: null,
      wantResumeMenstruation: null,
      menstrualNotes: null
    }
  },

  methods: {
    handleRadioChange(e) {
      // console.log(e)
      const field = e.currentTarget.dataset.field;
      const value = e.detail.value;
      // console.log("User selected:", { field, value });
      this.setData({
        [`formData.${field}`]: value
      }, () => {
        // console.log("Updated formData:", this.data.formData);
      });
    },

    handleConfirm(e) {
      const date = new Date(e.detail.value);
      this.setData({
        lastPeriodDate: date.toISOString().split('T')[0]
      });
    },

    getFormData() {
      if (this.data.isMenopause === null) {
        wx.showToast({
          title: '请选择月经情况',
          icon: 'none'
        });
        throw new Error('月经情况未选择');
      }
      
      // Validate based on selection
      const errors = [];
      if (this.data.isMenopause) {
        if (!this.data.lastPeriodDate) {
          errors.push('请选择末次月经日期');
        }
      } else {
        const { cycleDisorder, disorderFrequency, cycleLength, periodLength, menstrualVolume } = this.data.formData;
        if (!cycleDisorder) errors.push('请选择周期是否紊乱');
        // if (!disorderFrequency) errors.push('请选择紊乱频率');
        if (!cycleLength) errors.push('请填写周期天数');
        if (!periodLength) errors.push('请填写经期天数');
        if (!menstrualVolume) errors.push('请选择经量');
      }
      
      if (errors.length > 0) {
        wx.showToast({
          title: errors.join('；'),
          icon: 'none'
        });
        throw new Error(errors.join('；'));
      }

      const data = {
        is_menopause: this.data.isMenopause,
        last_period_date: this.data.isMenopause ? this.data.lastPeriodDate : null,
        menopause_duration: this.data.formData.menopauseDuration,
        want_resume_menstruation: this.data.formData.wantResumeMenstruation,
        menstrual_notes: this.data.formData.menstrualNotes
      };

      if (!this.data.isMenopause) {
        const { cycleDisorder, disorderFrequency, cycleLength, periodLength, menstrualVolume } = this.data.formData;
        // Log the data being transmitted
        // console.log("Transmitting MenstrualSurvey data:", {
        //   cycleDisorder,
        //   disorderFrequency,
        //   cycleLength,
        //   periodLength,
        //   menstrualVolume
        // });

        Object.assign(data, {
          cycle_disorder: cycleDisorder, // Transmit actual value
          disorder_frequency: disorderFrequency, // Transmit actual value
          cycle_length: cycleLength, // Transmit actual value
          period_length: periodLength, // Transmit actual value
          menstrual_volume: menstrualVolume // Transmit actual value
        });
      }

      return data;
    },

    setFormData(data) {
      console.log("Inside MenstrualSurvey.setFormData");
      console.log("Received data:", data);
      const newData = {
        isMenopause: data.is_menopause !== undefined ? data.is_menopause : null,
        radioValue: data.is_menopause !== undefined && data.is_menopause !== null ? (data.is_menopause === 1 ? 'A' : 'B') : null,
        lastPeriodDate: data.last_period_date ? new Date(data.last_period_date).toISOString().split('T')[0] : null,
        formData: {
          cycleDisorder: data.cycle_disorder != null ? data.cycle_disorder.toString() : null,
          disorderFrequency: data.disorder_frequency != null ? data.disorder_frequency.toString() : null,
          cycleLength: data.cycle_length != null ? data.cycle_length.toString() : null,
          periodLength: data.period_length != null ? data.period_length.toString() : null,
          menstrualVolume: data.menstrual_volume != null ? data.menstrual_volume.toString() : null,
          menopauseDuration: data.menopause_duration || null,
          wantResumeMenstruation: data.want_resume_menstruation || null,
          menstrualNotes: data.menstrual_notes != null ? data.menstrual_notes.toString() : null
        },
        showQuestions: data.is_menopause !== undefined && data.is_menopause !== null ? !data.is_menopause : false
      };
      // console.log("Setting new data:", newData);
      this.setData(newData, () => {
        this.triggerEvent('formDataChange', { detail: newData });
        // console.log("Data set and view updated successfully");
      });
    },

    toggleQuestions(e) {
      const value = e.detail.value;
      // console.log("Radio value changed to:", value);
      this.setData({
        isMenopause: value === 'A',
        showQuestions: value === 'B',
        radioValue: value
      });
    },

    toggleDatePicker() {
      this.setData({
        showDatePicker: !this.data.showDatePicker
      });
    },
    
    handleTextInput(e) {
      const field = e.currentTarget.dataset.field;
      const value = e.detail.value;
      this.setData({
        [`formData.${field}`]: value
      });
    }
  },

  ready() {
    // 设置当前日期
    this.setData({
      today: new Date().toISOString().split('T')[0]
    });
    if (this.data.initialData) {
      this.setFormData(this.data.initialData);
    }
  }
});