<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import * as echarts from 'echarts'
import 'echarts-gl'

// 图表实例
const leftTopChart = ref<echarts.ECharts>()
const leftBottomChart = ref<echarts.ECharts>()
const centerChart = ref<echarts.ECharts>()
const rightTopChart = ref<echarts.ECharts>()
const rightBottomChart = ref<echarts.ECharts>()

// 当前时间
const currentTime = ref('')

// 中间图表类型：3d 或 map
const centerChartType = ref<'3d' | 'map'>('3d')

// 更新时间
const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit', 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit' 
  })
}

// 模拟数据
const mockData = {
  studentTotal: 1580,
  questionnaireTotal: 45,
  forumTotal: 328,
  vacateTotal: 156
}

// 切换中间图表
const toggleCenterChart = () => {
  centerChartType.value = centerChartType.value === '3d' ? 'map' : '3d'
  
  if (centerChartType.value === 'map') {
    // 加载地图数据
    fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json')
      .then(response => response.json())
      .then(chinaJson => {
        echarts.registerMap('china', chinaJson)
        initCenterChart()
      })
      .catch(() => {
        console.warn('地图数据加载失败')
        centerChartType.value = '3d'
        initCenterChart()
      })
  } else {
    initCenterChart()
  }
}

// 左上 - 学生专业分布柱状图
const initLeftTopChart = () => {
  const chartDom = document.getElementById('leftTopChart')
  if (!chartDom) return
  
  leftTopChart.value = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '学生专业分布',
      left: 'center',
      top: 15,
      textStyle: {
        color: '#00d4ff',
        fontSize: 18,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      backgroundColor: 'rgba(0, 20, 40, 0.9)',
      borderColor: '#00d4ff',
      textStyle: {
        color: '#fff'
      }
    },
    grid: {
      left: '15%',
      right: '10%',
      bottom: '15%',
      top: '25%'
    },
    xAxis: {
      type: 'category',
      data: ['计算机', '软件工程', '网络工程', '信息安全', '数据科学'],
      axisLine: {
        lineStyle: {
          color: '#00d4ff'
        }
      },
      axisLabel: {
        color: '#00d4ff',
        fontSize: 11,
        rotate: 15
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        lineStyle: {
          color: '#00d4ff'
        }
      },
      axisLabel: {
        color: '#00d4ff'
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.1)'
        }
      }
    },
    series: [
      {
        name: '学生数',
        type: 'bar',
        data: [320, 280, 245, 198, 165],
        barWidth: '50%',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#00d4ff' },
            { offset: 1, color: 'rgba(0, 212, 255, 0.3)' }
          ]),
          borderRadius: [8, 8, 0, 0]
        },
        label: {
          show: true,
          position: 'top',
          color: '#00d4ff',
          fontSize: 12,
          fontWeight: 'bold'
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#00ffcc' },
              { offset: 1, color: 'rgba(0, 255, 204, 0.5)' }
            ])
          }
        }
      }
    ]
  }
  
  leftTopChart.value.setOption(option)
}

// 左下 - 问卷完成率环形图
const initLeftBottomChart = () => {
  const chartDom = document.getElementById('leftBottomChart')
  if (!chartDom) return
  
  leftBottomChart.value = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '问卷完成率',
      left: 'center',
      top: 15,
      textStyle: {
        color: '#00d4ff',
        fontSize: 18,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0, 20, 40, 0.9)',
      borderColor: '#00d4ff',
      textStyle: {
        color: '#fff'
      },
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      bottom: '8%',
      left: 'center',
      textStyle: {
        color: '#00d4ff',
        fontSize: 12
      },
      itemWidth: 12,
      itemHeight: 12
    },
    series: [
      {
        name: '问卷状态',
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '48%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#001428',
          borderWidth: 3
        },
        label: {
          show: true,
          position: 'outside',
          color: '#00d4ff',
          formatter: '{b}\n{d}%',
          fontSize: 12,
          fontWeight: 'bold'
        },
        labelLine: {
          show: true,
          lineStyle: {
            color: '#00d4ff'
          }
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold'
          },
          itemStyle: {
            shadowBlur: 15,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 212, 255, 0.8)'
          }
        },
        data: [
          { 
            value: 32, 
            name: '已完成',
            itemStyle: { 
              color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
                { offset: 0, color: '#00d4ff' },
                { offset: 1, color: '#0088ff' }
              ])
            }
          },
          { 
            value: 13, 
            name: '进行中',
            itemStyle: { 
              color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
                { offset: 0, color: '#ffd700' },
                { offset: 1, color: '#ff8c00' }
              ])
            }
          }
        ]
      }
    ]
  }
  
  leftBottomChart.value.setOption(option)
}

// 中间 - 3D图表或地图
const initCenterChart = () => {
  const chartDom = document.getElementById('centerChart')
  if (!chartDom) return
  
  if (!centerChart.value) {
    centerChart.value = echarts.init(chartDom)
  }
  
  if (centerChartType.value === '3d') {
    // 2.5D数据可视化 - 多层次数据展示
    const option = {
      backgroundColor: 'transparent',
      title: {
        text: '校园数据全景分析',
        subtext: 'Campus Data Panoramic Analysis',
        left: 'center',
        top: 20,
        textStyle: {
          color: '#00d4ff',
          fontSize: 24,
          fontWeight: 'bold',
          textShadowColor: 'rgba(0, 212, 255, 0.8)',
          textShadowBlur: 15
        },
        subtextStyle: {
          color: 'rgba(0, 212, 255, 0.6)',
          fontSize: 12,
          fontStyle: 'italic'
        }
      },
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(0, 20, 40, 0.95)',
        borderColor: '#00d4ff',
        borderWidth: 2,
        textStyle: {
          color: '#fff',
          fontSize: 13
        }
      },
      legend: {
        data: ['学生管理', '问卷系统', '论坛互动', '请假审批', '数据分析'],
        top: '8%',
        textStyle: {
          color: '#00d4ff',
          fontSize: 13
        },
        itemWidth: 20,
        itemHeight: 14
      },
      grid: [
        // 第一层 - 主数据区
        {
          left: '10%',
          right: '10%',
          top: '18%',
          height: '25%',
          containLabel: true
        },
        // 第二层 - 趋势区
        {
          left: '10%',
          right: '10%',
          top: '48%',
          height: '20%',
          containLabel: true
        },
        // 第三层 - 对比区
        {
          left: '10%',
          right: '10%',
          top: '73%',
          height: '20%',
          containLabel: true
        }
      ],
      xAxis: [
        // 第一层X轴
        {
          type: 'category',
          gridIndex: 0,
          data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
          axisLine: {
            lineStyle: {
              color: '#00d4ff',
              width: 2
            }
          },
          axisLabel: {
            color: '#00d4ff',
            fontSize: 12,
            fontWeight: 'bold'
          },
          axisTick: {
            show: false
          }
        },
        // 第二层X轴
        {
          type: 'category',
          gridIndex: 1,
          data: ['第1周', '第2周', '第3周', '第4周'],
          axisLine: {
            lineStyle: {
              color: '#00ffcc',
              width: 2
            }
          },
          axisLabel: {
            color: '#00ffcc',
            fontSize: 12
          },
          axisTick: {
            show: false
          }
        },
        // 第三层X轴
        {
          type: 'category',
          gridIndex: 2,
          data: ['学生', '问卷', '论坛', '请假', '分析'],
          axisLine: {
            lineStyle: {
              color: '#ffd700',
              width: 2
            }
          },
          axisLabel: {
            color: '#ffd700',
            fontSize: 12
          },
          axisTick: {
            show: false
          }
        }
      ],
      yAxis: [
        // 第一层Y轴
        {
          type: 'value',
          gridIndex: 0,
          name: '日活跃度',
          nameTextStyle: {
            color: '#00d4ff',
            fontSize: 12
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: 'rgba(0, 212, 255, 0.3)'
            }
          },
          axisLabel: {
            color: '#00d4ff',
            fontSize: 11
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(0, 212, 255, 0.1)'
            }
          }
        },
        // 第二层Y轴
        {
          type: 'value',
          gridIndex: 1,
          name: '周增长率',
          nameTextStyle: {
            color: '#00ffcc',
            fontSize: 12
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: 'rgba(0, 255, 204, 0.3)'
            }
          },
          axisLabel: {
            color: '#00ffcc',
            fontSize: 11,
            formatter: '{value}%'
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(0, 255, 204, 0.1)'
            }
          }
        },
        // 第三层Y轴
        {
          type: 'value',
          gridIndex: 2,
          name: '总量统计',
          nameTextStyle: {
            color: '#ffd700',
            fontSize: 12
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: 'rgba(255, 215, 0, 0.3)'
            }
          },
          axisLabel: {
            color: '#ffd700',
            fontSize: 11
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255, 215, 0, 0.1)'
            }
          }
        }
      ],
      series: [
        // 第一层 - 面积图（日活跃度）
        {
          name: '学生管理',
          type: 'line',
          xAxisIndex: 0,
          yAxisIndex: 0,
          data: [820, 932, 901, 934, 1290, 1330, 1320],
          smooth: true,
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(0, 212, 255, 0.5)' },
                { offset: 1, color: 'rgba(0, 212, 255, 0.05)' }
              ]
            }
          },
          lineStyle: {
            width: 3,
            color: '#00d4ff',
            shadowColor: 'rgba(0, 212, 255, 0.5)',
            shadowBlur: 10
          },
          itemStyle: {
            color: '#00d4ff',
            borderWidth: 2,
            borderColor: '#fff'
          },
          emphasis: {
            scale: true,
            itemStyle: {
              borderWidth: 3,
              shadowBlur: 15,
              shadowColor: 'rgba(0, 212, 255, 0.8)'
            }
          }
        },
        {
          name: '论坛互动',
          type: 'line',
          xAxisIndex: 0,
          yAxisIndex: 0,
          data: [320, 402, 401, 434, 590, 630, 620],
          smooth: true,
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(0, 255, 204, 0.4)' },
                { offset: 1, color: 'rgba(0, 255, 204, 0.05)' }
              ]
            }
          },
          lineStyle: {
            width: 3,
            color: '#00ffcc',
            shadowColor: 'rgba(0, 255, 204, 0.5)',
            shadowBlur: 10
          },
          itemStyle: {
            color: '#00ffcc',
            borderWidth: 2,
            borderColor: '#fff'
          }
        },
        // 第二层 - 柱状图（周增长率）
        {
          name: '增长率',
          type: 'bar',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: [12, 18, 15, 22],
          barWidth: '50%',
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#00ffcc' },
                { offset: 1, color: 'rgba(0, 255, 204, 0.3)' }
              ]
            },
            borderRadius: [8, 8, 0, 0],
            shadowColor: 'rgba(0, 255, 204, 0.5)',
            shadowBlur: 10
          },
          label: {
            show: true,
            position: 'top',
            color: '#00ffcc',
            fontSize: 13,
            fontWeight: 'bold',
            formatter: '{c}%'
          },
          emphasis: {
            itemStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: '#00ffff' },
                  { offset: 1, color: 'rgba(0, 255, 255, 0.5)' }
                ]
              }
            }
          }
        },
        // 第三层 - 象形柱图（总量统计）
        {
          name: '总量',
          type: 'pictorialBar',
          xAxisIndex: 2,
          yAxisIndex: 2,
          data: [1580, 45, 328, 156, 892],
          symbol: 'diamond',
          symbolSize: ['80%', '60%'],
          itemStyle: {
            color: (params: any) => {
              const colors = ['#00d4ff', '#00ffcc', '#ffd700', '#ff6b9d', '#a78bfa']
              return {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: colors[params.dataIndex] },
                  { offset: 1, color: colors[params.dataIndex] + '40' }
                ]
              }
            },
            shadowColor: 'rgba(255, 215, 0, 0.5)',
            shadowBlur: 15
          },
          label: {
            show: true,
            position: 'top',
            color: '#ffd700',
            fontSize: 14,
            fontWeight: 'bold',
            formatter: '{c}'
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 25,
              shadowColor: 'rgba(255, 215, 0, 0.8)'
            }
          },
          z: 10
        }
      ]
    }
    
    centerChart.value.setOption(option, true)
  } else {
    // 中国地图
    const option = {
      title: {
        text: '学生生源地分布',
        left: 'center',
        top: 25,
        textStyle: {
          color: '#00d4ff',
          fontSize: 22,
          fontWeight: 'bold',
          textShadowColor: 'rgba(0, 212, 255, 0.8)',
          textShadowBlur: 10
        }
      },
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(0, 20, 40, 0.9)',
        borderColor: '#00d4ff',
        textStyle: {
          color: '#fff'
        },
        formatter: '{b}: {c}人'
      },
      visualMap: {
        min: 0,
        max: 500,
        text: ['高', '低'],
        realtime: false,
        calculable: true,
        inRange: {
          color: ['#001428', '#004d66', '#0088ff', '#00d4ff', '#00ffcc']
        },
        textStyle: {
          color: '#00d4ff',
          fontSize: 12
        },
        left: '5%',
        bottom: '10%'
      },
      series: [
        {
          name: '学生人数',
          type: 'map',
          map: 'china',
          roam: true,
          scaleLimit: {
            min: 1,
            max: 3
          },
          itemStyle: {
            areaColor: '#001428',
            borderColor: '#00d4ff',
            borderWidth: 1.5
          },
          emphasis: {
            itemStyle: {
              areaColor: '#0088ff',
              borderColor: '#00ffcc',
              borderWidth: 2,
              shadowBlur: 20,
              shadowColor: 'rgba(0, 212, 255, 0.8)'
            },
            label: {
              color: '#fff',
              fontSize: 14,
              fontWeight: 'bold'
            }
          },
          label: {
            show: true,
            color: '#00d4ff',
            fontSize: 10
          },
          data: [
            { name: '北京', value: 320 },
            { name: '上海', value: 280 },
            { name: '广东', value: 450 },
            { name: '浙江', value: 380 },
            { name: '江苏', value: 420 },
            { name: '山东', value: 350 },
            { name: '河南', value: 290 },
            { name: '四川', value: 260 },
            { name: '湖北', value: 240 },
            { name: '湖南', value: 220 },
            { name: '河北', value: 200 },
            { name: '福建', value: 180 },
            { name: '安徽', value: 170 },
            { name: '陕西', value: 160 },
            { name: '辽宁', value: 150 }
          ]
        }
      ]
    }
    centerChart.value.setOption(option, true)
  }
}

// 右上 - 论坛活跃度雷达图
const initRightTopChart = () => {
  const chartDom = document.getElementById('rightTopChart')
  if (!chartDom) return
  
  rightTopChart.value = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '论坛活跃度分析',
      left: 'center',
      top: 15,
      textStyle: {
        color: '#00d4ff',
        fontSize: 18,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      backgroundColor: 'rgba(0, 20, 40, 0.9)',
      borderColor: '#00d4ff',
      textStyle: {
        color: '#fff'
      }
    },
    legend: {
      bottom: '8%',
      left: 'center',
      textStyle: {
        color: '#00d4ff',
        fontSize: 12
      }
    },
    radar: {
      center: ['50%', '50%'],
      radius: '60%',
      indicator: [
        { name: '发帖量', max: 100 },
        { name: '评论量', max: 100 },
        { name: '点赞量', max: 100 },
        { name: '活跃用户', max: 100 },
        { name: '互动率', max: 100 }
      ],
      axisName: {
        color: '#00d4ff',
        fontSize: 12,
        fontWeight: 'bold'
      },
      splitArea: {
        areaStyle: {
          color: ['rgba(0, 212, 255, 0.05)', 'rgba(0, 212, 255, 0.1)']
        }
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.4)'
        }
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.4)'
        }
      }
    },
    series: [
      {
        name: '论坛数据',
        type: 'radar',
        data: [
          {
            value: [85, 72, 90, 68, 78],
            name: '本周',
            areaStyle: {
              color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
                { offset: 0, color: 'rgba(0, 212, 255, 0.6)' },
                { offset: 1, color: 'rgba(0, 212, 255, 0.1)' }
              ])
            },
            lineStyle: {
              color: '#00d4ff',
              width: 3,
              shadowColor: 'rgba(0, 212, 255, 0.8)',
              shadowBlur: 10
            },
            itemStyle: {
              color: '#00d4ff',
              borderColor: '#fff',
              borderWidth: 2
            }
          },
          {
            value: [65, 58, 75, 55, 62],
            name: '上周',
            areaStyle: {
              color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
                { offset: 0, color: 'rgba(255, 215, 0, 0.4)' },
                { offset: 1, color: 'rgba(255, 215, 0, 0.05)' }
              ])
            },
            lineStyle: {
              color: '#ffd700',
              width: 2
            },
            itemStyle: {
              color: '#ffd700',
              borderColor: '#fff',
              borderWidth: 2
            }
          }
        ]
      }
    ]
  }
  
  rightTopChart.value.setOption(option)
}

// 右下 - 请假类型分布玫瑰图
const initRightBottomChart = () => {
  const chartDom = document.getElementById('rightBottomChart')
  if (!chartDom) return
  
  rightBottomChart.value = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '请假类型分布',
      left: 'center',
      top: 15,
      textStyle: {
        color: '#00d4ff',
        fontSize: 18,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0, 20, 40, 0.9)',
      borderColor: '#00d4ff',
      textStyle: {
        color: '#fff'
      },
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      bottom: '8%',
      left: 'center',
      textStyle: {
        color: '#00d4ff',
        fontSize: 11
      },
      itemWidth: 12,
      itemHeight: 12
    },
    series: [
      {
        name: '请假类型',
        type: 'pie',
        radius: [30, 110],
        center: ['50%', '48%'],
        roseType: 'area',
        itemStyle: {
          borderRadius: 8,
          borderColor: '#001428',
          borderWidth: 2
        },
        label: {
          show: true,
          color: '#00d4ff',
          formatter: '{b}\n{d}%',
          fontSize: 11,
          fontWeight: 'bold'
        },
        data: [
          { 
            value: 45, 
            name: '病假',
            itemStyle: { 
              color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
                { offset: 0, color: '#00d4ff' },
                { offset: 1, color: '#0088ff' }
              ])
            }
          },
          { 
            value: 38, 
            name: '事假',
            itemStyle: { 
              color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
                { offset: 0, color: '#00ffcc' },
                { offset: 1, color: '#00cc99' }
              ])
            }
          },
          { 
            value: 28, 
            name: '公假',
            itemStyle: { 
              color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
                { offset: 0, color: '#ffd700' },
                { offset: 1, color: '#ff8c00' }
              ])
            }
          },
          { 
            value: 45, 
            name: '其他',
            itemStyle: { 
              color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
                { offset: 0, color: '#a78bfa' },
                { offset: 1, color: '#7c3aed' }
              ])
            }
          }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 15,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 212, 255, 0.8)'
          }
        }
      }
    ]
  }
  
  rightBottomChart.value.setOption(option)
}

// 初始化所有图表
const initCharts = () => {
  initLeftTopChart()
  initLeftBottomChart()
  initCenterChart()
  initRightTopChart()
  initRightBottomChart()
}

// 窗口大小改变时重新渲染图表
const handleResize = () => {
  leftTopChart.value?.resize()
  leftBottomChart.value?.resize()
  centerChart.value?.resize()
  rightTopChart.value?.resize()
  rightBottomChart.value?.resize()
}

onMounted(() => {
  updateTime()
  setInterval(updateTime, 1000)
  
  // 延迟初始化图表，确保DOM已渲染
  setTimeout(() => {
    initCharts()
  }, 100)
  
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  
  // 清理动画帧
  if (centerChart.value && (centerChart.value as any)._animationFrame) {
    cancelAnimationFrame((centerChart.value as any)._animationFrame)
  }
  
  leftTopChart.value?.dispose()
  leftBottomChart.value?.dispose()
  centerChart.value?.dispose()
  rightTopChart.value?.dispose()
  rightBottomChart.value?.dispose()
})
</script>

<template>
  <div class="data-dashboard">
    <!-- 头部区域 -->
    <div class="header-area">
      <!-- 左侧统计数据 -->
      <div class="left-stats">
        <div class="stat-item">
          <span class="stat-label">学生总数</span>
          <span class="stat-value">{{ mockData.studentTotal }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">问卷总数</span>
          <span class="stat-value">{{ mockData.questionnaireTotal }}</span>
        </div>
      </div>

      <!-- 中间倒梯形标题 -->
      <div class="center-trapezoid">
        <div class="trapezoid-title">数据看板</div>
        <div class="trapezoid-time">{{ currentTime }}</div>
      </div>

      <!-- 右侧统计数据 -->
      <div class="right-stats">
        <div class="stat-item">
          <span class="stat-label">论坛帖子</span>
          <span class="stat-value">{{ mockData.forumTotal }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">请假申请</span>
          <span class="stat-value">{{ mockData.vacateTotal }}</span>
        </div>
      </div>
    </div>

    <!-- 图表展示区域 -->
    <div class="charts-area">
      <!-- 左侧图表区域 -->
      <div class="left-section">
        <div class="chart-box">
          <div id="leftTopChart" class="chart"></div>
        </div>
        <div class="chart-box">
          <div id="leftBottomChart" class="chart"></div>
        </div>
      </div>

      <!-- 中间大图表区域 -->
      <div class="center-section">
        <div class="chart-box">
          <!-- 切换按钮 -->
          <div class="chart-switch">
            <button 
              :class="{ active: centerChartType === '3d' }" 
              @click="toggleCenterChart"
            >
              <span class="btn-icon">🎲</span>
              3D视图
            </button>
            <button 
              :class="{ active: centerChartType === 'map' }" 
              @click="toggleCenterChart"
            >
              <span class="btn-icon">🗺️</span>
              地图视图
            </button>
          </div>
          <div id="centerChart" class="chart"></div>
        </div>
      </div>

      <!-- 右侧图表区域 -->
      <div class="right-section">
        <div class="chart-box">
          <div id="rightTopChart" class="chart"></div>
        </div>
        <div class="chart-box">
          <div id="rightBottomChart" class="chart"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.data-dashboard {
  width: 100%;
  min-height: 100vh;
  background: #001428;
  background-image: 
    radial-gradient(circle at 20% 50%, rgba(0, 212, 255, 0.05) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(0, 136, 255, 0.05) 0%, transparent 50%);
  padding: 0 20px;
  overflow: hidden;
  box-sizing: border-box;

  // 头部区域
  .header-area {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
    height: 60px;

    .left-stats,
    .right-stats {
      display: flex;
      gap: 30px;

      .stat-item {
        display: flex;
        align-items: center;
        gap: 10px;

        .stat-label {
          font-size: 14px;
          color: rgba(0, 212, 255, 0.7);
          font-weight: 400;
        }

        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #00d4ff;
          font-family: 'Arial', sans-serif;
          text-shadow: 0 0 10px rgba(0, 212, 255, 0.6);
        }
      }
    }

    // 中间倒梯形
    .center-trapezoid {
      position: relative;
      width: 240px;
      height: 60px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(180deg, 
          rgba(0, 212, 255, 0.15) 0%, 
          rgba(0, 136, 255, 0.1) 100%);
        clip-path: polygon(0% 0%, 100% 0%, 85% 100%, 15% 100%);
        border: 2px solid rgba(0, 212, 255, 0.5);
        box-shadow: 
          0 0 15px rgba(0, 212, 255, 0.3),
          inset 0 0 15px rgba(0, 212, 255, 0.1);
      }

      &::after {
        content: '';
        position: absolute;
        top: -2px;
        left: -2px;
        right: -2px;
        bottom: -2px;
        background: linear-gradient(90deg, 
          transparent 30%, 
          rgba(0, 212, 255, 0.4) 50%, 
          transparent 70%);
        clip-path: polygon(0% 0%, 100% 0%, 85% 100%, 15% 100%);
        animation: borderFlow 3s linear infinite;
        z-index: -1;
      }

      .trapezoid-title {
        position: relative;
        z-index: 1;
        font-size: 20px;
        font-weight: bold;
        color: #00d4ff;
        text-shadow: 0 0 10px rgba(0, 212, 255, 0.8);
        letter-spacing: 4px;
        margin-bottom: 5px;
      }

      .trapezoid-time {
        position: relative;
        z-index: 1;
        font-size: 12px;
        color: rgba(0, 212, 255, 0.7);
        font-family: 'Courier New', monospace;
      }
    }
  }

  // 图表展示区域
  .charts-area {
    display: grid;
    grid-template-columns: 400px 1fr 400px;
    grid-template-rows: 1fr;
    gap: 20px;
    height: calc(100vh - 120px);
    min-height: 600px;

    // 左侧区域
    .left-section {
      display: grid;
      grid-template-rows: 1fr 1fr;
      gap: 20px;
    }

    // 中间区域
    .center-section {
      display: flex;
    }

    // 右侧区域
    .right-section {
      display: grid;
      grid-template-rows: 1fr 1fr;
      gap: 20px;
    }

    // 统一的图表盒子样式
    .chart-box {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, rgba(0, 212, 255, 0.03) 0%, rgba(0, 136, 255, 0.03) 100%);
      border: 2px solid rgba(0, 212, 255, 0.4);
      border-radius: 12px;
      padding: 20px;
      position: relative;
      overflow: hidden;
      box-shadow: 
        inset 0 0 30px rgba(0, 212, 255, 0.08),
        0 0 20px rgba(0, 212, 255, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;

      // 顶部扫描线动画
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(90deg, transparent, #00d4ff, transparent);
        animation: scan 3s linear infinite;
      }

      // 四角装饰
      &::after {
        content: '';
        position: absolute;
        top: 10px;
        left: 10px;
        right: 10px;
        bottom: 10px;
        border: 1px solid rgba(0, 212, 255, 0.2);
        border-radius: 8px;
        pointer-events: none;
      }

      .chart {
        width: 100%;
        height: 100%;
        position: relative;
        z-index: 1;
      }

      // 切换按钮样式
      .chart-switch {
        position: absolute;
        top: 20px;
        right: 20px;
        z-index: 10;
        display: flex;
        gap: 10px;

        button {
          padding: 8px 16px;
          background: rgba(0, 212, 255, 0.1);
          border: 1px solid rgba(0, 212, 255, 0.4);
          border-radius: 6px;
          color: rgba(0, 212, 255, 0.8);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 6px;
          backdrop-filter: blur(5px);

          .btn-icon {
            font-size: 16px;
          }

          &:hover {
            background: rgba(0, 212, 255, 0.2);
            border-color: rgba(0, 212, 255, 0.6);
            color: #00d4ff;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 212, 255, 0.3);
          }

          &.active {
            background: rgba(0, 212, 255, 0.3);
            border-color: #00d4ff;
            color: #00d4ff;
            box-shadow: 
              0 0 15px rgba(0, 212, 255, 0.5),
              inset 0 0 10px rgba(0, 212, 255, 0.2);
            font-weight: bold;
          }
        }
      }
    }
  }
}

// 扫描线动画
@keyframes scan {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

// 边框流动动画
@keyframes borderFlow {
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 200% 50%;
  }
}

// 响应式布局
@media (max-width: 1600px) {
  .data-dashboard {
    .charts-area {
      grid-template-columns: 1fr;
      grid-template-rows: auto auto auto;
      gap: 15px;
      height: auto;

      .left-section,
      .right-section {
        grid-column: 1;
        grid-row: auto;
        grid-template-rows: auto;
        grid-template-columns: 1fr 1fr;
        gap: 15px;
      }

      .center-section {
        grid-column: 1;
        grid-row: auto;
        min-height: 500px;
      }
    }
  }
}

@media (max-width: 768px) {
  .data-dashboard {
    padding: 10px;

    .header-area {
      flex-direction: column;
      height: auto;
      gap: 10px;

      .left-stats,
      .right-stats {
        gap: 15px;
      }
    }

    .charts-area {
      .left-section,
      .right-section {
        grid-template-columns: 1fr;
      }
    }
  }
}
</style>



