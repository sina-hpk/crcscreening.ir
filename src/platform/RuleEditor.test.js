import React,{useState} from 'react';
import {render,screen,fireEvent} from '@testing-library/react';
import RuleEditor,{ConditionsEditor} from './RuleEditor';

const config={questions:[{id:'q',type:'multi',label:{en:'Symptoms'},options:[{id:'blood',label:{en:'Blood'}},{id:'pain',label:{en:'Pain'}}]}],rules:[],results:{refer:{title:{en:'Referral'}}},tests:{colonoscopy:{en:'Colonoscopy'}}};
test('condition form preserves option identifiers and removes unchecked choices',()=>{
 let latest;
 function Harness(){const [value,setValue]=useState([]);return <ConditionsEditor config={config} lang="en" value={value} onChange={v=>{latest=v;setValue(v);}}/>;}
 render(<Harness/>);fireEvent.click(screen.getByRole('button',{name:'Add condition'}));
 fireEvent.click(screen.getByLabelText('Blood'));fireEvent.click(screen.getByLabelText('Pain'));
 expect(latest).toEqual([{field:'q',op:'in',value:['blood','pain']}]);
 fireEvent.click(screen.getByLabelText('Blood'));expect(latest[0].value).toEqual(['pain']);
 fireEvent.change(screen.getByLabelText('Operator'),{target:{value:'notIn'}});expect(latest[0]).toEqual({field:'q',op:'notIn',value:[]});
});
test('new rule starts disabled and has a valid selected result',()=>{
 const onChange=jest.fn();render(<RuleEditor config={config} lang="en" onChange={onChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Add rule'}));
 expect(onChange.mock.calls[0][0][0]).toMatchObject({enabled:false,result:'refer',test:'colonoscopy',when:[]});
});
