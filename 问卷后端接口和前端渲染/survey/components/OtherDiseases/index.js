// miniapp/components/OtherDiseases/index.js
Component({
  properties: {
    initialData: {
      type: Object,
      value: {}
    }
  },

  data: {
    formData: {
      // 子宫状况
      uterus_removed: false,
      endometrial_cancer: false,
      uterine_sarcoma: false,
      uterine_fibroids: false,
      endometriosis: false,
      endometrial_hyperplasia: false,
      
      // 卵巢状况
      ovarian_removed: false,
      ovarian_cancer: false,
      
      // 乳腺状况
      breast_cancer: false,
      breast_benign_lesions: false,
      breast_cancer_family_history: false,
      
      // 其它疾病史
      gallstones: false,
      lupus: false,
      rheumatoid_arthritis: false,
      epilepsy: false,
      migraine: false,
      asthma: false,
      porphyria: false,
      otosclerosis: false,
      meningioma: false,
      thrombosis: false,
      hypertension: false,
      hyperlipidemia: false,
      diabetes: false,
      fragility_fracture: false,
      unexplained_vaginal_bleeding: false,
      
      other_disease: false,
      other_disease_value: '',
      current_medication: '',
      
      // 绝经期症状
      menopause_genital_dryness: false,
      menopause_genital_burning: false,
      menopause_genital_irritation: false,
      menopause_urinary_frequency: false,
      menopause_urinary_urgency: false,
      menopause_urinary_pain: false,
      
      // 家族史
      thrombosis_family_history: false,
      breast_cancer_family_history: false
    }
  },

  methods: {
    getFormData() {
      return {
        // 子宫状况
        uterus_removed: this.data.formData.uterus_removed,
        endometrial_cancer: this.data.formData.endometrial_cancer,
        uterine_sarcoma: this.data.formData.uterine_sarcoma,
        uterine_fibroids: this.data.formData.uterine_fibroids,
        endometriosis: this.data.formData.endometriosis,
        endometrial_hyperplasia: this.data.formData.endometrial_hyperplasia,
        
        // 卵巢状况
        ovarian_removed: this.data.formData.ovarian_removed,
        ovarian_cancer: this.data.formData.ovarian_cancer,
        
        // 乳腺状况
        breast_cancer: this.data.formData.breast_cancer,
        breast_benign_lesions: this.data.formData.breast_benign_lesions,
        breast_cancer_family_history: this.data.formData.breast_cancer_family_history,
        
        // 其它疾病史
        gallstones: this.data.formData.gallstones,
        lupus: this.data.formData.lupus,
        rheumatoid_arthritis: this.data.formData.rheumatoid_arthritis,
        epilepsy: this.data.formData.epilepsy,
        migraine: this.data.formData.migraine,
        asthma: this.data.formData.asthma,
        porphyria: this.data.formData.porphyria,
        otosclerosis: this.data.formData.otosclerosis,
        meningioma: this.data.formData.meningioma,
        thrombosis: this.data.formData.thrombosis,
        hypertension: this.data.formData.hypertension,
        hyperlipidemia: this.data.formData.hyperlipidemia,
        diabetes: this.data.formData.diabetes,
        fragility_fracture: this.data.formData.fragility_fracture,
        unexplained_vaginal_bleeding: this.data.formData.unexplained_vaginal_bleeding,
        
        other_disease: this.data.formData.other_disease,
        other_disease_value: this.data.formData.other_disease_value,
        current_medication: this.data.formData.current_medication,
        
        // 绝经期症状
        menopause_genital_dryness: this.data.formData.menopause_genital_dryness,
        menopause_genital_burning: this.data.formData.menopause_genital_burning,
        menopause_genital_irritation: this.data.formData.menopause_genital_irritation,
        menopause_urinary_frequency: this.data.formData.menopause_urinary_frequency,
        menopause_urinary_urgency: this.data.formData.menopause_urinary_urgency,
        menopause_urinary_pain: this.data.formData.menopause_urinary_pain,
        
        // 家族史
        thrombosis_family_history: this.data.formData.thrombosis_family_history,
        breast_cancer_family_history: this.data.formData.breast_cancer_family_history
      };
    },

    setFormData(data) {
      // console.log("Inside OtherDiseases.setFormData");
      // console.log("Received data:", data);
      const newData = {
        formData: {
          uterus_removed: data.uterus_removed === 1 ? true : data.uterus_removed === 0 ? false : this.data.formData.uterus_removed,
          breast_benign_lesions: data.breast_benign_lesions === 1 ? true : data.breast_benign_lesions === 0 ? false : this.data.formData.breast_benign_lesions,
          uterine_fibroids: data.uterine_fibroids === 1 ? true : data.uterine_fibroids === 0 ? false : this.data.formData.uterine_fibroids,
          endometriosis: data.endometriosis === 1 ? true : data.endometriosis === 0 ? false : this.data.formData.endometriosis,
          endometrial_hyperplasia: data.endometrial_hyperplasia === 1 ? true : data.endometrial_hyperplasia === 0 ? false : this.data.formData.endometrial_hyperplasia,
          gallstones: data.gallstones === 1 ? true : data.gallstones === 0 ? false : this.data.formData.gallstones,
          epilepsy: data.epilepsy === 1 ? true : data.epilepsy === 0 ? false : this.data.formData.epilepsy,
          migraine: data.migraine === 1 ? true : data.migraine === 0 ? false : this.data.formData.migraine,
          asthma: data.asthma === 1 ? true : data.asthma === 0 ? false : this.data.formData.asthma,
          meningioma: data.meningioma === 1 ? true : data.meningioma === 0 ? false : this.data.formData.meningioma,
          lupus: data.lupus === 1 ? true : data.lupus === 0 ? false : this.data.formData.lupus,
          hypertension: data.hypertension === 1 ? true : data.hypertension === 0 ? false : this.data.formData.hypertension,
          ovarian_removed: data.ovarian_removed === 1 ? true : data.ovarian_removed === 0 ? false : this.data.formData.ovarian_removed,
          uterine_sarcoma: data.uterine_sarcoma === 1 ? true : data.uterine_sarcoma === 0 ? false : this.data.formData.uterine_sarcoma,
          hyperlipidemia: data.hyperlipidemia === 1 ? true : data.hyperlipidemia === 0 ? false : this.data.formData.hyperlipidemia,
          diabetes: data.diabetes === 1 ? true : data.diabetes === 0 ? false : this.data.formData.diabetes,
          fragility_fracture: data.fragility_fracture === 1 ? true : data.fragility_fracture === 0 ? false : this.data.formData.fragility_fracture,
          rheumatoid_arthritis: data.rheumatoid_arthritis === 1 ? true : data.rheumatoid_arthritis === 0 ? false : this.data.formData.rheumatoid_arthritis,
          porphyria: data.porphyria === 1 ? true : data.porphyria === 0 ? false : this.data.formData.porphyria,
          otosclerosis: data.otosclerosis === 1 ? true : data.otosclerosis === 0 ? false : this.data.formData.otosclerosis,
          unexplained_vaginal_bleeding: data.unexplained_vaginal_bleeding === 1 ? true : data.unexplained_vaginal_bleeding === 0 ? false : this.data.formData.unexplained_vaginal_bleeding,
          breast_cancer: data.breast_cancer === 1 ? true : data.breast_cancer === 0 ? false : this.data.formData.breast_cancer,
          ovarian_cancer: data.ovarian_cancer === 1 ? true : data.ovarian_cancer === 0 ? false : this.data.formData.ovarian_cancer,
          endometrial_cancer: data.endometrial_cancer === 1 ? true : data.endometrial_cancer === 0 ? false : this.data.formData.endometrial_cancer,
          uterine_removed: data.uterine_removed === 1 ? true : data.uterine_removed === 0 ? false : this.data.formData.uterine_removed,
          other_cancer: (data.other_cancer !== null && data.other_cancer !== undefined && data.other_cancer !== '') ||
                        (data.other_cancer_value !== null && data.other_cancer_value !== undefined && data.other_cancer_value.trim() !== ''),
          other_cancer_value: (data.other_cancer !== null && data.other_cancer !== undefined && data.other_cancer !== '') ? data.other_cancer :
                             (data.other_cancer_value !== null && data.other_cancer_value !== undefined && data.other_cancer_value.trim() !== '') ? data.other_cancer_value : '',
          menopause_genital_dryness: data.menopause_genital_dryness === 1 ? true : data.menopause_genital_dryness === 0 ? false : this.data.formData.menopause_genital_dryness,
          menopause_genital_burning: data.menopause_genital_burning === 1 ? true : data.menopause_genital_burning === 0 ? false : this.data.formData.menopause_genital_burning,
          menopause_genital_irritation: data.menopause_genital_irritation === 1 ? true : data.menopause_genital_irritation === 0 ? false : this.data.formData.menopause_genital_irritation,
          menopause_urinary_frequency: data.menopause_urinary_frequency === 1 ? true : data.menopause_urinary_frequency === 0 ? false : this.data.formData.menopause_urinary_frequency,
          menopause_urinary_urgency: data.menopause_urinary_urgency === 1 ? true : data.menopause_urinary_urgency === 0 ? false : this.data.formData.menopause_urinary_urgency,
          menopause_urinary_pain: data.menopause_urinary_pain === 1 ? true : data.menopause_urinary_pain === 0 ? false : this.data.formData.menopause_urinary_pain,
          thrombosis_family_history: data.thrombosis_family_history === 1 ? true : data.thrombosis_family_history === 0 ? false : this.data.formData.thrombosis_family_history,
          thrombosis: data.thrombosis === 1 ? true : data.thrombosis === 0 ? false : this.data.formData.thrombosis,
          breast_cancer_family_history: data.breast_cancer_family_history === 1 ? true : data.breast_cancer_family_history === 0 ? false : this.data.formData.breast_cancer_family_history,
          current_medication: (data.current_medication !== null && data.current_medication !== undefined && data.current_medication !== '') ? data.current_medication :'',


          other_disease: (data.other_disease !== null && data.other_disease !== undefined && data.other_disease !== '') ||
          (data.other_disease_value !== null && data.other_disease_value !== undefined && data.other_disease_value.trim() !== ''),
          other_disease_value: (data.other_disease !== null && data.other_disease !== undefined && data.other_disease !== '') ? data.other_disease_value :
               (data.other_disease_value !== null && data.other_disease_value !== undefined && data.other_disease_value.trim() !== '') ? data.other_disease_value : '',
        }
      };
      // console.log("Setting new data:", newData);
      this.setData(newData, () => {
        this.triggerEvent('formDataChange', { detail: newData });
        // console.log("Data set and view updated successfully");
      });
    },

    handleCheckboxChange(e) {
      const { disease } = e.currentTarget.dataset;
      const value = e.detail.value;
      const checked = value.length > 0;
      
      this.setData({
        [`formData.${disease}`]: checked
      }, () => {
        // console.log("Updated formData:", this.data.formData);
        this.triggerEvent('formDataChange', { detail: this.data.formData });
      });
    },

    handleInputChange(e) {
      const { field } = e.currentTarget.dataset;
      const value = e.detail.value;
      
      this.setData({
        [`formData.${field}`]: value
      }, () => {
        this.triggerEvent('formDataChange', { detail: this.data.formData });
      });
    }
  },

  ready() {
    // console.log("OtherDiseases component ready");
    // console.log("Component instance:", this);
    // console.log("Component properties:", this.properties);
    // console.log("Component data:", this.data);
    
    if (this.data.initialData) {
      // console.log("Initial data received:", this.data.initialData);
      this.setFormData(this.data.initialData);
    } else {
      // console.log("No initial data received");
    }
    
    // Test event binding
    setTimeout(() => {
      // console.log("Testing event binding...");
      this.triggerEvent('testEvent', { message: 'Test event triggered' });
    }, 1000);
  }
});
