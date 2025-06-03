// 获取所有订单的检查项目详情
const detailsPromises = orderIds.map((id) => 
  fetch(`/api/exam-details/by-order/${id}`)
    .then((res) => (res.ok ? res.json() : []))
    .catch((err) => {
      console.error(`获取订单${id}检查项目详情出错:`, err);
      return [];
    }),
); 