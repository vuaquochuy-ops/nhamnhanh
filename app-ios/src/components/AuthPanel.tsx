import {nativeReturn} from '../native/formReturn';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Keyboard,Pressable,StyleSheet,View} from 'react-native';
import {Text,type TextInput} from '../i18n/ui';
import {t} from '../i18n/core';
import {useAccount} from '../account/AccountProvider';
import {ApiError} from '../account/api';
import {trackEngagement} from '../account/track';
import {rememberedLoginNow,readRememberedLogin} from '../account/rememberedLogin';
import {initialAuthForm,nameIssue,emailIssue,identifierIssue,passwordIssue,recoveryPhoneIssue,type AuthIssue} from '../engine/authPolicy';
import {AuthField} from './AuthField';
import {Button} from './AuthButton';
import {ForgotPasswordForm} from './ForgotPasswordForm';
import {ManualRecoveryForm} from './ManualRecoveryForm';
import {colors} from '../theme';
let loginFailures=0;
type Field='identifier'|'name'|'email'|'password'|'phone';
export function AuthPanel({onAuthStart,onAuthEnd,onContinue,onErrorLayout,onNavigate,initialForm,renderFormSwitch}:{renderFormSwitch?:(form:'login'|'register',disabled:boolean,onChange:(form:'login'|'register')=>void)=>ReactNode;initialForm?:'login'|'register';onAuthStart:(register:boolean)=>void;onAuthEnd:()=>void;onContinue:()=>void;onErrorLayout?:()=>void;onNavigate?:()=>void}){
 const a=useAccount();
 const [remembered,setRemembered]=useState(rememberedLoginNow),[view,setView]=useState<'register'|'login'|'forgot'|'support'>(()=>initialForm??(initialAuthForm(rememberedLoginNow()).register?'register':'login'));
 const [username,setUsername]=useState(()=>rememberedLoginNow()?.username??''),[name,setName]=useState(''),[email,setEmail]=useState(''),[phone,setPhone]=useState(''),[password,setPassword]=useState(''),[showPassword,setShowPassword]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[credentialsError,setCredentialsError]=useState(false),[emailTaken,setEmailTaken]=useState(false),[touched,setTouched]=useState<Partial<Record<Field,boolean>>>({}),[submitted,setSubmitted]=useState(false),[loaded,setLoaded]=useState(!!remembered);
 const edited=useRef(false),sending=useRef(false),emailRef=useRef<TextInput>(null),passwordRef=useRef<TextInput>(null),phoneRef=useRef<TextInput>(null),focusPassword=useRef(false),measuredOpen=useRef(false),measuredValidation=useRef(new Set<string>());
 useEffect(()=>{let alive=true;void readRememberedLogin().then(row=>{if(!alive)return;if(!edited.current&&row){setRemembered(row);setUsername(row.username);if(initialForm!=='register')setView('login');}setLoaded(true);});return()=>{alive=false;};},[]);
 useEffect(()=>{if(!loaded||measuredOpen.current)return;measuredOpen.current=true;trackEngagement('auth_flow',undefined,{action:'open',status:'open',authDefault:remembered?'login':'register',remembered:remembered?1:0});},[loaded,remembered]);
 useEffect(()=>{if(view==='login'&&focusPassword.current){focusPassword.current=false;passwordRef.current?.focus();}},[view]);
 useEffect(()=>{onNavigate?.();},[view]);
 const register=view==='register';
 const issues:Record<Field,AuthIssue|null>={identifier:identifierIssue(username),name:nameIssue(name),email:emailIssue(email),password:passwordIssue(password),phone:recoveryPhoneIssue(phone)};
 const visible=(field:Field)=>(submitted||touched[field])?issues[field]?.message:undefined;
 const blur=(field:Field)=>{setTouched(x=>({...x,[field]:true}));const issue=issues[field],key=field+':'+issue?.rule;if(issue&&!measuredValidation.current.has(key)){measuredValidation.current.add(key);trackEngagement('auth_flow',undefined,{action:'validation',status:'invalid',authField:field,authRule:issue.rule});}};
 const change=(fn:(value:string)=>void)=>(value:string)=>{edited.current=true;fn(value);};
 const switchForm=(next:'register'|'login',reason:'button'|'email_taken'|'login_failed'='button')=>{
  edited.current=true;trackEngagement('auth_flow',undefined,{action:'switch',status:'open',authFrom:view==='register'?'register':'login',authReason:reason});
  if(next==='register'&&username.includes('@'))setEmail(username.trim());
  if(reason==='email_taken'){setUsername(email.trim());focusPassword.current=true;}
  setView(next);setPassword('');setError('');setCredentialsError(false);setEmailTaken(false);setTouched({});setSubmitted(false);
 };
 const forgot=()=>{trackEngagement('auth_flow',undefined,{action:'login_failed_choice',status:'open',authChoice:'forgot'});setView('forgot');setError('');};
 const submit=async()=>{
  setSubmitted(true);
  if(sending.current||busy||a.loading||(register?(issues.name||issues.email||issues.password||issues.phone):(issues.identifier||issues.password)))return;
  sending.current=true;setBusy(true);setError('');setEmailTaken(false);setCredentialsError(false);onAuthStart(register);Keyboard.dismiss();
  try{await a.authenticate(register,register?'':username,password,name,{email,recoveryPhone:phone,feedbackConsent:false});}
  catch(e){onAuthEnd();if(e instanceof ApiError&&e.code==='email_taken'){setEmailTaken(true);setTouched(x=>({...x,email:true}));}else if(!register&&e instanceof ApiError&&e.status===401){loginFailures++;setCredentialsError(true);setPassword('');}else setError(e instanceof Error?e.message:'Không thể kết nối.');}
  finally{sending.current=false;setBusy(false);}
 };
 if(view==='forgot')return <View style={s.root}><Button label="← Đăng nhập" variant="quiet" onPress={()=>setView('login')}/><ForgotPasswordForm initialUsername={username} onContinue={onContinue}/></View>;
 if(view==='support')return <View style={s.root}><Button label="← Đăng nhập" variant="quiet" onPress={()=>setView('login')}/><ManualRecoveryForm initialUsername={username} onContinue={onContinue}/></View>;
 return <View style={s.root}>
  {renderFormSwitch?.(register?'register':'login',busy,switchForm)}
  <Text accessibilityRole="header" style={s.title}>{register?'Tạo tài khoản':remembered?'Chào lại!':'Đăng nhập'}</Text>
  <Text style={s.desc}>{register?'Giữ kỷ lục và các ván khách. Chơi tiếp ngay sau khi tạo.':remembered?t('Máy này đã đăng nhập @{username} trước đây. Nhập mật khẩu để tiếp tục.',{username:remembered.username}):'Dùng email hoặc tên đăng nhập của bạn.'}</Text>
  {credentialsError&&<View style={s.alert} accessibilityRole="alert" onLayout={onErrorLayout}>
   <Text style={s.alertTitle}>Email, tên đăng nhập hoặc mật khẩu chưa đúng</Text>
   <Text style={s.desc}>{loginFailures>=2?t('Đã sai {n} lần. Đặt lại mật khẩu sẽ nhanh hơn.',{n:loginFailures}):'Kiểm tra lại, hoặc chọn một cách dưới đây.'}</Text>
   <Button label="Quên mật khẩu" onPress={forgot}/><Button label="Tạo tài khoản mới" variant="secondary" onPress={()=>{trackEngagement('auth_flow',undefined,{action:'login_failed_choice',status:'open',authChoice:'register'});switchForm('register','login_failed');}}/>
  </View>}
  {register&&<AuthField {...nativeReturn('next',()=>emailRef.current?.focus())} label="Tên hiển thị" placeholder="Ví dụ: An Nguyễn" hint="Hiện trên bảng xếp hạng, tối đa 16 ký tự." value={name} onChangeText={change(setName)} onBlur={()=>blur('name')} error={visible('name')} maxLength={16} autoComplete="nickname" editable={!busy}/>}
  {register?<View style={{gap:8}}><AuthField ref={emailRef} {...nativeReturn('next',()=>passwordRef.current?.focus())} label="Email" accessibilityLabel="Email khôi phục (bắt buộc)" placeholder="ban@gmail.com" hint="Dùng để đăng nhập và lấy lại mật khẩu. Không hiện công khai." value={email} onChangeText={value=>{change(setEmail)(value);setEmailTaken(false);}} onBlur={()=>blur('email')} error={emailTaken?'Email này đã có tài khoản.':visible('email')} keyboardType="email-address" autoComplete="email" autoCapitalize="none" autoCorrect={false} maxLength={254} editable={!busy}/>{emailTaken&&<Button label="Đăng nhập bằng email này" variant="secondary" onPress={()=>switchForm('login','email_taken')}/>}</View>:
   <AuthField {...nativeReturn('next',()=>passwordRef.current?.focus())} label="Email hoặc tên đăng nhập" placeholder="ban@gmail.com hoặc huy_123" value={username} onChangeText={change(setUsername)} onBlur={()=>blur('identifier')} error={visible('identifier')} autoCapitalize="none" autoCorrect={false} autoComplete="username" maxLength={254} editable={!busy}/>}
  <AuthField ref={passwordRef} label="Mật khẩu" placeholder="Ít nhất 8 ký tự" hint="Ít nhất 8 ký tự." value={password} onChangeText={change(setPassword)} onBlur={()=>blur('password')} error={visible('password')} secureTextEntry={!showPassword} reveal={showPassword} onToggleReveal={()=>setShowPassword(x=>!x)} autoCapitalize="none" autoCorrect={false} autoComplete={register?'new-password':'current-password'} maxLength={128} editable={!busy} onSubmitEditing={()=>void submit()} {...nativeReturn(register?'next':'go',()=>register?phoneRef.current?.focus():void submit())}/>
  {register&&<AuthField ref={phoneRef} {...nativeReturn('go',()=>void submit())} label="Số điện thoại (không bắt buộc)" placeholder="0912 345 678" hint="Giúp lấy lại tài khoản nếu không dùng được email. Không hiện công khai." value={phone} onChangeText={change(setPhone)} onBlur={()=>blur('phone')} error={visible('phone')} keyboardType="phone-pad" autoComplete="tel" maxLength={40} editable={!busy}/>}
  {!!error&&<Text accessibilityRole="alert" style={s.error} onLayout={onErrorLayout}>{error}</Text>}
  <Button label={busy?'Đang xử lý…':register?'Tạo tài khoản và lưu kỷ lục':'Đăng nhập'} disabled={busy||a.loading||!!(register?(issues.name||issues.email||issues.password||issues.phone):(issues.identifier||issues.password))} onPress={()=>void submit()}/>
  {!register&&<View style={s.links}><Pressable accessibilityRole="button" onPress={()=>setView('forgot')}><Text style={s.link}>Quên mật khẩu?</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>setView('support')}><Text style={s.link}>Quên cả tên đăng nhập?</Text></Pressable></View>}
  {!renderFormSwitch&&<><View style={s.divider}><View style={s.line}/><Text style={s.small}>{register?'đã có tài khoản?':'chưa có tài khoản?'}</Text><View style={s.line}/></View>
  <Button label={register?'Đăng nhập':'Tạo tài khoản'} variant="secondary" disabled={busy} onPress={()=>switchForm(register?'login':'register')}/></>}
  {register&&<Text style={s.small}>Chỉ tên hiển thị và kỷ lục được công khai.</Text>}
 </View>;
}
const s=StyleSheet.create({root:{gap:16},title:{fontSize:32,lineHeight:38,fontWeight:'900',color:colors.ink},desc:{fontSize:15,lineHeight:22,color:colors.inkSoft},alert:{backgroundColor:colors.key,borderColor:colors.redPen,borderWidth:2,borderRadius:12,padding:14,gap:10},alertTitle:{fontSize:17,fontWeight:'800',color:colors.ink,lineHeight:23},error:{color:colors.redPen,fontSize:15,lineHeight:22},links:{flexDirection:'row',flexWrap:'wrap',gap:12,justifyContent:'space-between'},link:{color:colors.ink,fontSize:14,lineHeight:21,fontWeight:'700',textDecorationLine:'underline',paddingVertical:6},divider:{flexDirection:'row',alignItems:'center',gap:10},line:{height:1,backgroundColor:colors.gridMajor,flex:1},small:{fontSize:13,lineHeight:19,color:colors.inkSoft}});
