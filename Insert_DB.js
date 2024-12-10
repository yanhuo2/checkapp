const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

db.serialize(() => {
  // 插入 Customer 数据
  const customerData = {
    customer_id: '60121922',
    name: '张方花',
    phone: '', // 假设电话号码未知，可以后续补充
    gender: '女'
  };

  db.run(`INSERT INTO Customer (customer_id, name, phone, gender) VALUES (?, ?, ?, ?)`, 
         [customerData.customer_id, customerData.name, customerData.phone, customerData.gender], function(err) {
    if (err) {
      console.error('Error inserting customer data:', err.message);
      db.close();
      return;
    } else {
      console.log('Customer inserted with ID:', this.lastID);

      // 插入 Orders 数据
      const orderData = {
        OrderID: '2411010021',
        UserID: this.lastID, // 使用刚插入的 Customer 的 ID
        Order_Code: '2411010021',
        Order_Time: new Date().toISOString() // 假设订单时间为当前时间，可以后续补充具体时间
      };

      db.run(`INSERT INTO Orders (OrderID, UserID, Order_Code, Order_Time) VALUES (?, ?, ?, ?)`, 
             [orderData.OrderID, orderData.UserID, orderData.Order_Code, orderData.Order_Time], function(err) {
        if (err) {
          console.error('Error inserting order data:', err.message);
          db.close();
          return;
        } else {
          console.log('Order inserted with ID:', this.lastID);

          // 插入 Review 数据
          const reviewData = {
            OrderID: orderData.OrderID,
            reviewId: '3a1606b6-19fd-404b-e768-816119df050e',
            summaryID: '', // 假设 summaryID 未知，可以后续补充
            diagnosisCode: '',
            diagnosisName: '',
            summaryAdvise: '',
            consultAdvise: '',
            ReportURL: ''
          };

          db.run(`INSERT INTO Review (OrderID, reviewId, summaryID, diagnosisCode, diagnosisName, summaryAdvise, consultAdvise, ReportURL) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, 
                 [reviewData.OrderID, reviewData.reviewId, reviewData.summaryID, reviewData.diagnosisCode, reviewData.diagnosisName, reviewData.summaryAdvise, reviewData.consultAdvise, reviewData.ReportURL], function(err) {
            if (err) {
              console.error('Error inserting review data:', err.message);
              db.close();
              return;
            } else {
              console.log('Review inserted with ID:', this.lastID);

              // 插入 Summary_Exam 数据
              const summaries = [
                {
                  summaryID: this.lastID,
                  examId: '3a15f798-a754-b93a-1f04-04a8793b11f0'
                },
                {
                  summaryID: this.lastID,
                  examId: '3a15f798-a738-c3df-72bf-1b7fe444ba24'
                }
              ];

              summaries.forEach(summary => {
                db.run(`INSERT INTO Summary_Exam (summaryID, examId) VALUES (?, ?)`, 
                       [summary.summaryID, summary.examId], function(err) {
                  if (err) {
                    console.error('Error inserting summary_exam data:', err.message);
                    db.close();
                    return;
                  } else {
                    console.log('Summary_Exam inserted with ID:', this.lastID);
                  }
                });
              });

              // 插入 Exam 数据
              const exams = [
                {
                  examId: '3a15f798-a754-b93a-1f04-04a8793b11f0',
                  examName: '身高体重血压腰围臀围'
                },
                {
                  examId: '3a15f798-a738-c3df-72bf-1b7fe444ba24',
                  examName: '血脂七项'
                }
              ];

              exams.forEach(exam => {
                db.run(`INSERT INTO Exam (examId, examName) VALUES (?, ?)`, 
                       [exam.examId, exam.examName], function(err) {
                  if (err) {
                    console.error('Error inserting exam data:', err.message);
                    db.close();
                    return;
                  } else {
                    console.log('Exam inserted with ID:', this.lastID);
                  }
                });
              });

              // 插入 Review 数据的详细信息
              const detailedReviews = [
                {
                  reviewId: '3a1606b6-19fd-404b-e768-816119df050e',
                  diagnosisCode: '1d59f98e-9819-4768-b07d-e838064d0e1e',
                  diagnosisName: '血压高',
                  summaryAdvise: '高血压是一种常见的循环系统疾病，主要特征是动脉血压持续升高。正常情况下，心脏泵血进入血管时会产生一定的压力，这个压力被称为血压。当心脏收缩（收缩压）和舒张（舒张压）时的血压值超过一定范围，即被定义为高血压。长期高血压会增加心血管疾病、脑卒中等严重健康问题的风险。',
                  consultAdvise: '建议您调整生活方式，包括减少盐分摄入、控制体重、定期进行有氧运动、限制酒精和戒烟。同时，保持良好的心理状态也很重要。如果通过生活方式的改变无法有效控制血压，或血压值持续高于140/90mmHg，请及时就医，由心血管科医生评估是否需要药物治疗。',
                  isCritical: true
                },
                {
                  reviewId: '3a1606b6-19fd-404b-e768-816119df050e',
                  diagnosisCode: '高密度脂蛋白 偏低',
                  diagnosisName: '高密度脂蛋白 偏低',
                  summaryAdvise: '',
                  consultAdvise: '',
                  isCritical: false
                },
                {
                  reviewId: '3a1606b6-19fd-404b-e768-816119df050e',
                  diagnosisCode: '收缩压：162，偏高,该指标异常，参考值：90-140',
                  diagnosisName: '收缩压：162，偏高,该指标异常，参考值：90-140',
                  summaryAdvise: '高血压是指动脉血压持续升高的一种状态。心脏将血液泵入血管时，会对血管壁产生压力，这个压力就是血压。血压分为收缩压和舒张压，收缩压是指心脏收缩时的最大压力，正常范围为90-140毫米汞柱。高血压可能导致心脏病、脑卒中、肾功能不全等严重健康问题。',
                  consultAdvise: '建议您注意饮食，减少盐分摄入，多吃蔬菜水果，保持适量运动，避免过度劳累和精神紧张。如果血压持续偏高，建议您咨询心血管内科医生进行进一步评估和治疗。',
                  isCritical: false
                },
                {
                  reviewId: '3a1606b6-19fd-404b-e768-816119df050e',
                  diagnosisCode: '舒张压：111，偏高,该指标异常，参考值：60-90',
                  diagnosisName: '舒张压：111，偏高,该指标异常，参考值：60-90',
                  summaryAdvise: '舒张压是指心脏在舒张期（即心脏放松时）血液对血管壁的压力。正常情况下，舒张压的参考值为60-90毫米汞柱。舒张压偏高可能与多种因素有关，如遗传、年龄、体重、饮食习惯、运动量、压力等。长期舒张压偏高可能会增加心血管疾病的风险，如心脏病、脑卒中等。',
                  consultAdvise: '建议您注意生活方式的调整，包括减少盐分摄入、保持健康体重、增加有氧运动、避免过度饮酒和吸烟、保持良好的睡眠质量和减轻压力。如果经过3个月的生活方式调整后，舒张压仍然偏高，建议您咨询心血管科医生进行进一步评估。',
                  isCritical: false
                },
                {
                  reviewId: '3a1606b6-19fd-404b-e768-816119df050e',
                  diagnosisCode: 'BMI：28.4，偏高,该指标异常，参考值：18-24',
                  diagnosisName: 'BMI：28.4，偏高,该指标异常，参考值：18-24',
                  summaryAdvise: 'BMI（身体质量指数）是通过体重和身高的比例来评估一个人的体重是否在健康范围内。计算公式为体重（公斤）除以身高（米）的平方。正常范围为18-24。您的BMI为28.4，属于超重范围。长期超重会增加心血管疾病、糖尿病、高血压等慢性疾病的风险。建议通过合理饮食和适量运动来控制体重。',
                  consultAdvise: '建议您调整饮食结构，减少高热量食物的摄入，增加蔬菜和水果的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、慢跑、游泳等。保持良好的生活习惯，避免久坐不动。',
                  isCritical: false
                },
                {
                  reviewId: '3a1606b6-19fd-404b-e768-816119df050e',
                  diagnosisCode: '脂蛋白a偏高',
                  diagnosisName: '脂蛋白a偏高',
                  summaryAdvise: '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。',
                  consultAdvise: '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。',
                  isCritical: false
                },
                {
                  reviewId: '3a1606b6-19fd-404b-e768-816119df050e',
                  diagnosisCode: '腰围：88cm，偏高,该指标异常，参考值：0-85',
                  diagnosisName: '腰围：88cm，偏高,该指标异常，参考值：0-85',
                  summaryAdvise: '腰围是指腰部最细处的周长，通常用于评估腹部脂肪的积累情况。腰围偏高可能意味着腹部脂肪过多，这会增加心血管疾病、糖尿病和代谢综合征的风险。正常成年男性的腰围应小于85厘米，女性应小于80厘米。腰围偏高可能是由于不良的生活习惯，如饮食不健康、缺乏运动等。',
                  consultAdvise: '建议改善生活习惯，包括均衡饮食、减少高糖高脂食物的摄入，增加蔬菜水果的摄入量，每周进行至少150分钟的中等强度有氧运动。如果腰围持续偏高或伴有其他健康问题，建议咨询内分泌科或营养科医生。',
                  isCritical: false
                },
                {
                  reviewId: '3a1606b6-19fd-404b-e768-816119df050e',
                  diagnosisCode: '双肺多发微、小结节，Lung-RADS　2类，建议年度复查。　',
                  diagnosisName: '双肺多发微、小结节，Lung-RADS　2类，建议年度复查。　',
                  summaryAdvise: '双肺多发微、小结节是指在胸部CT检查中发现肺部存在多个直径小于3毫米（微结节）或3-10毫米（小结节）的圆形或类圆形病灶。这些结节可以是良性的，如炎症、肉芽肿等，也可以是恶性的，如早期肺癌。肺部的主要功能是进行气体交换，将氧气输送到血液中，并排出二氧化碳。肺部位于胸腔内，分为左肺和右肺，右肺有三个叶，左肺有两个叶。双肺多发微、小结节的出现可能与吸烟、环境污染、职业暴露等因素有关，也可能没有明显的病因。',
                  consultAdvise: '建议保持良好的生活习惯，避免吸烟和二手烟，减少接触有害物质。注意室内空气流通，定期开窗通风。保持健康饮食，多吃新鲜蔬菜水果，增强免疫力。如果出现持续咳嗽、咳血、胸痛等症状，应及时就医，建议前往呼吸科进一步检查。',
                  isCritical: false
                },
                {
                  reviewId: '3a1606b6-19fd-404b-e768-816119df050e',
                  diagnosisCode: '葡萄糖偏高',
                  diagnosisName: '葡萄糖偏高',
                  summaryAdvise: '葡萄糖是人体主要的能量来源，主要通过食物中的碳水化合物分解而来。正常情况下，胰岛素帮助葡萄糖进入细胞内被利用。当血液中的葡萄糖水平超过正常范围时，称为血糖偏高或高血糖。常见原因包括饮食不当、缺乏运动、胰岛素分泌不足或胰岛素抵抗等。长期高血糖可能导致糖尿病及其并发症，如心血管疾病、肾病、视网膜病变等。',
                  consultAdvise: '建议调整饮食结构，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。保持规律的运动，每周至少150分钟的中等强度有氧运动。避免长时间久坐，保持健康的生活方式。如果持续偏高，建议咨询内分泌科医生。',
                  isCritical: false
                },
                {
                  reviewId: '3a1606b6-19fd-404b-e768-816119df050e',
                  diagnosisCode: '脂肪肝',
                  diagnosisName: '脂肪肝',
                  summaryAdvise: '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。',
                  consultAdvise: '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。',
                  isCritical: false
                }
              ];

              detailedReviews.forEach(review => {
                db.run(`INSERT INTO Review (OrderID, reviewId, diagnosisCode, diagnosisName, summaryAdvise, consultAdvise, isCritical) VALUES (?, ?, ?, ?, ?, ?, ?)`, 
                       [orderData.OrderID, review.reviewId, review.diagnosisCode, review.diagnosisName, review.summaryAdvise, review.consultAdvise, review.isCritical], function(err) {
                  if (err) {
                    console.error('Error inserting detailed review data:', err.message);
                    db.close();
                    return;
                  } else {
                    console.log('Detailed Review inserted with ID:', this.lastID);
                  }
                });
              });

              // 关闭数据库连接
              db.close((err) => {
                if (err) {
                  console.error(err.message);
                }
                console.log('Database insertion completed successfully.');
              });
            }
          });
        }
      });
    }
  });
});
