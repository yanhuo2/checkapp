// miniapp/components/BasicInfo/index.js

Component({
  properties: {
    initialData: {
      type: Object,
      value: {}
    }
  },

  data: {
    formData: {
      name: '',
      phone: '',
      height: '',
      weight: '',
      waist: '',
      birth_date: '',
      menarche_age: null, // Add menarche_age
      parity: null, // Add parity
      has_mirena: null,
      mirena_placement_date: ''
    },
    showDatePicker: false,
    selectedDate: null,
    today: '',
    showBasicInfo: true
  },

  methods: {
    getFormData() {
      // Form validation
      const errors = [];
      const { phone, height, weight, waist, name = '', birth_date, menarche_age, parity } = this.data.formData;
      const trimmedName = name ? name.trim() : '';
      const isLoggedIn = !this.data.showBasicInfo;
      
      if (!isLoggedIn) {
        if (!trimmedName) errors.push('请填写姓名');
        if (!phone) errors.push('请填写手机号码');
      }
      if (!height) errors.push('请填写身高');
      if (!weight) errors.push('请填写体重');
      if (!waist) errors.push('请填写腰围');
      // Add validation for new fields (optional, could just check for presence or rely on backend)
      // if (menarche_age === null || menarche_age === '') errors.push('请填写初潮年龄');
      // if (parity === null || parity === '') errors.push('请填写生产次数');
      if (errors.length > 0) {
        wx.showToast({
          title: errors.join('；'),
          icon: 'none',
          duration: 2000
        });
        throw new Error(errors.join('；'));
      }

      // console.log('Current formData:', this.data.formData);
      // console.log('Selected date:', this.data.selectedDate);
      
      return {
        ...this.data.formData,
        name: trimmedName,
        birth_date: birth_date || this.data.selectedDate.toISOString().split('T')[0],
        has_mirena: this.data.formData.has_mirena,
        mirena_placement_date: this.data.formData.has_mirena == 'A' ? this.data.formData.mirena_placement_date || null : null,
      };
    },

    setFormData(data) {
      console.log("Received in BasicInfo: ", data);
      const newData = {
        formData: {
          name: data.name || '',
          phone: data.phone || '',
          height: data.height != null ? data.height.toString() : '',
          weight: data.weight != null ? data.weight.toString() : '',
          waist: data.waist != null ? data.waist.toString() : '',
          birth_date: data.birth_date ? data.birth_date.split('T')[0] : new Date().toISOString().split('T')[0],
          menarche_age: data.menarche_age != null ? data.menarche_age.toString() : null,
          parity: data.parity != null ? data.parity.toString() : null,
          has_mirena: data.has_mirena || null,
          mirena_placement_date: data.has_mirena == 'A' ? data.mirena_placement_date || null : null
        },
        selectedDate: data.birth_date ? new Date(data.birth_date.split('T')[0]) : new Date()
      };
      
      this.setData(newData, () => {
        this.triggerEvent('formDataChange', { detail: newData });
      });
    },

    handleInputChange(e) {
      const { field } = e.currentTarget.dataset;
      const value = e.detail.value || '';
      
      this.setData({
        [`formData.${field}`]: value
      }, () => {
        if (field === 'phone' && value.length === 11) {
          console.log('Valid 11-digit phone number entered:', value);
          // if (this.data.formData.name) {
            this.triggerEvent('checkUser', {
              phone: value,
              name: this.data.formData.name
            });
          // }
        }
      });
    },


    handleDateChange(e) {
      const dateStr = e.detail.value;
      // console.log('Date changed to:', dateStr);
      const date = new Date(dateStr);
      this.setData({
        selectedDate: date,
        showDatePicker: false,
        'formData.birth_date': dateStr
      }, () => {
        console.log('After update, formData.birth_date:', this.data.formData.birth_date);
      });
    },

    toggleDatePicker() {
      this.setData({
        showDatePicker: !this.data.showDatePicker
      });
    },

    handleMirenaChange(e) {
      const value = e.detail.value;
      // console.log("Select has_mirena: ", value)
      this.setData({
        'formData.has_mirena': value,
      });
    },

    handleMirenaDateChange(e) {
      const dateStr = e.detail.value;
      this.setData({
        'formData.mirena_placement_date': dateStr
      });
    },

    toggleMirenaDatePicker() {
      this.setData({
        showMirenaDatePicker: !this.data.showMirenaDatePicker
      });
    }
  },

  ready() {
    // 设置当前日期
    this.setData({
      today: new Date().toISOString().split('T')[0]
    });
    
    // 检查缓存中是否有用户信息
    const phoneNumber = wx.getStorageSync('phoneNumber');
    const userName = wx.getStorageSync('userName');
    
    this.setData({
      showBasicInfo: !(phoneNumber && userName)
    });
    
    if (this.data.initialData) {
      this.setData({
        formData: {
          ...this.data.formData, // Keep existing fields
          ...this.data.initialData, // Overwrite with initial data
          birth_date: this.data.initialData.birth_date ?
            this.data.initialData.birth_date.split('T')[0] : new Date().toISOString().split('T')[0]
        },
        selectedDate: this.data.initialData.birth_date ?
          new Date(this.data.initialData.birth_date.split('T')[0]) : new Date()
      });
    }
  }
});

