import {useRef,useEffect} from 'react'
import * as echarts from 'echarts/core'
import {BarChart,LineChart} from 'echarts/charts'
import {GridComponent,TooltipComponent} from 'echarts/components'
import {CanvasRenderer} from 'echarts/renderers'
echarts.use([BarChart,LineChart,GridComponent,TooltipComponent,CanvasRenderer])
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
export default function Chart({x,series,bar=false,h=220}:any){
 const div=useRef<HTMLDivElement>(null)
 useEffect(()=>{let c=echarts.init(div.current)
 c.setOption({color:['#087658','#cf733a'],animation:!reduced,tooltip:{trigger:'axis'},grid:{left:6,right:19,top:18,bottom:5,containLabel:true},xAxis:{type:'category',data:x,axisLabel:{fontSize:10},axisTick:{show:false}},yAxis:{type:'value',scale:!bar,splitNumber:3,splitLine:{lineStyle:{color:'#e1e6de'}}},series:series.map((a:any)=>({type:bar?'bar':'line',data:a,symbolSize:7,areaStyle:bar?undefined:{opacity:.07},itemStyle:{borderRadius:4}}))})
 let obs=new ResizeObserver(()=>c.resize());obs.observe(div.current!);return()=>{obs.disconnect();c.dispose()}},[JSON.stringify([x,series])])
 return <div style={{height:h}} ref={div}/>
}

