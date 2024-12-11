document.addEventListener('DOMContentLoaded', () => {
    const app = new Vue({
        el: '#app',
        data: {
            activeTab: 'checkinType',
            checkinTypes: [],
            checkinUnits: [],
            checkinIntervals: [],
            newCheckinType: '',
            newCheckinUnit: '',
            newCheckinInterval: ''
        },
        components: {
            checkintype: {
                template: `
                    <div>
                        <h2 class="text-2xl font-bold mb-4">Checkin 类型</h2>
                        <form @submit.prevent="addCheckinType" class="mb-4">
                            <input v-model="newCheckinType" type="text" placeholder="新增 Checkin 类型" class="border p-2 mr-2">
                            <button type="submit" class="btn btn-primary">添加</button>
                        </form>
                        <ul class="list-group">
                            <li v-for="(type, index) in checkinTypes" :key="index" class="list-group-item d-flex justify-content-between align-items-center">
                                {{ type.Name }}
                                <div>
                                    <button @click="editCheckinType(type)" class="btn btn-sm btn-warning mr-2">编辑</button>
                                    <button @click="deleteCheckinType(type.ID)" class="btn btn-sm btn-danger">删除</button>
                                </div>
                            </li>
                        </ul>
                    </div>
                `,
                methods: {
                    addCheckinType() {
                        axios.post('/api/checkintypes', { Name: this.newCheckinType })
                            .then(response => {
                                this.checkinTypes.push(response.data);
                                this.newCheckinType = '';
                            })
                            .catch(error => console.error(error));
                    },
                    editCheckinType(type) {
                        const newName = prompt('编辑 Checkin 类型:', type.Name);
                        if (newName) {
                            axios.put(`/api/checkintypes/${type.ID}`, { Name: newName })
                                .then(response => {
                                    type.Name = response.data.Name;
                                })
                                .catch(error => console.error(error));
                        }
                    },
                    deleteCheckinType(id) {
                        axios.delete(`/api/checkintypes/${id}`)
                            .then(() => {
                                this.checkinTypes = this.checkinTypes.filter(type => type.ID !== id);
                            })
                            .catch(error => console.error(error));
                    }
                },
                mounted() {
                    axios.get('/api/checkintypes')
                        .then(response => {
                            this.checkinTypes = response.data;
                        })
                        .catch(error => console.error(error));
                }
            },
            checkinunit: {
                template: `
                    <div>
                        <h2 class="text-2xl font-bold mb-4">Checkin 单位</h2>
                        <form @submit.prevent="addCheckinUnit" class="mb-4">
                            <input v-model="newCheckinUnit" type="text" placeholder="新增 Checkin 单位" class="border p-2 mr-2">
                            <button type="submit" class="btn btn-primary">添加</button>
                        </form>
                        <ul class="list-group">
                            <li v-for="(unit, index) in checkinUnits" :key="index" class="list-group-item d-flex justify-content-between align-items-center">
                                {{ unit.Name }}
                                <div>
                                    <button @click="editCheckinUnit(unit)" class="btn btn-sm btn-warning mr-2">编辑</button>
                                    <button @click="deleteCheckinUnit(unit.ID)" class="btn btn-sm btn-danger">删除</button>
                                </div>
                            </li>
                        </ul>
                    </div>
                `,
                methods: {
                    addCheckinUnit() {
                        axios.post('/api/checkinunits', { Name: this.newCheckinUnit })
                            .then(response => {
                                this.checkinUnits.push(response.data);
                                this.newCheckinUnit = '';
                            })
                            .catch(error => console.error(error));
                    },
                    editCheckinUnit(unit) {
                        const newName = prompt('编辑 Checkin 单位:', unit.Name);
                        if (newName) {
                            axios.put(`/api/checkinunits/${unit.ID}`, { Name: newName })
                                .then(response => {
                                    unit.Name = response.data.Name;
                                })
                                .catch(error => console.error(error));
                        }
                    },
                    deleteCheckinUnit(id) {
                        axios.delete(`/api/checkinunits/${id}`)
                            .then(() => {
                                this.checkinUnits = this.checkinUnits.filter(unit => unit.ID !== id);
                            })
                            .catch(error => console.error(error));
                    }
                },
                mounted() {
                    axios.get('/api/checkinunits')
                        .then(response => {
                            this.checkinUnits = response.data;
                        })
                        .catch(error => console.error(error));
                }
            },
            checkinterval: {
                template: `
                    <div>
                        <h2 class="text-2xl font-bold mb-4">Checkin 间隔</h2>
                        <form @submit.prevent="addCheckinInterval" class="mb-4">
                            <input v-model="newCheckinInterval" type="text" placeholder="新增 Checkin 间隔" class="border p-2 mr-2">
                            <button type="submit" class="btn btn-primary">添加</button>
                        </form>
                        <ul class="list-group">
                            <li v-for="(interval, index) in checkinIntervals" :key="index" class="list-group-item d-flex justify-content-between align-items-center">
                                {{ interval.Name }}
                                <div>
                                    <button @click="editCheckinInterval(interval)" class="btn btn-sm btn-warning mr-2">编辑</button>
                                    <button @click="deleteCheckinInterval(interval.ID)" class="btn btn-sm btn-danger">删除</button>
                                </div>
                            </li>
                        </ul>
                    </div>
                `,
                methods: {
                    addCheckinInterval() {
                        axios.post('/api/checkintervals', { Name: this.newCheckinInterval })
                            .then(response => {
                                this.checkinIntervals.push(response.data);
                                this.newCheckinInterval = '';
                            })
                            .catch(error => console.error(error));
                    },
                    editCheckinInterval(interval) {
                        const newName = prompt('编辑 Checkin 间隔:', interval.Name);
                        if (newName) {
                            axios.put(`/api/checkintervals/${interval.ID}`, { Name: newName })
                                .then(response => {
                                    interval.Name = response.data.Name;
                                })
                                .catch(error => console.error(error));
                        }
                    },
                    deleteCheckinInterval(id) {
                        axios.delete(`/api/checkintervals/${id}`)
                            .then(() => {
                                this.checkinIntervals = this.checkinIntervals.filter(interval => interval.ID !== id);
                            })
                            .catch(error => console.error(error));
                    }
                },
                mounted() {
                    axios.get('/api/checkintervals')
                        .then(response => {
                            this.checkinIntervals = response.data;
                        })
                        .catch(error => console.error(error));
                }
            }
        }
    });
});
