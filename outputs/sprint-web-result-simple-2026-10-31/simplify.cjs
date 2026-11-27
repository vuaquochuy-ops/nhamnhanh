module.exports=function simplify(source,once){
 source=once(source,'interface Props {','interface Props {\n  prototypeCompact?: boolean;');
 source=once(source,'export function ResultScreen({ prototypeComparison,','export function ResultScreen({ prototypeCompact, prototypeComparison,');
 source=once(source,'  const account = useAccount();','  const account = useAccount();\n  const [previewExpanded,setPreviewExpanded]=useState(false);');
 source=once(source,'            </Text>\n\n            {verdict',`              {prototypeCompact && mastery && <Text> · {mastery.passes}/2 lượt đạt</Text>}\n            </Text>\n\n            {verdict`);
 // Keep the full incumbent mastery card accessible in detail; mode/tier stay on top.
 const masteryStart=source.indexOf('            {mastery&&<SprintMasteryCard');
 const masteryEnd=source.indexOf('            <View style={styles.hero}>',masteryStart);
 if(masteryStart<0||masteryEnd<0)throw Error('Mastery anchors missing');
 const mastery=source.slice(masteryStart,masteryEnd);
 source=once(source,mastery,`            {!prototypeCompact && <>${mastery}</>}\n`);
 const bestStart=source.indexOf('            <Text style={{ color: colors.inkSoft, fontSize: 15');
 const bestEnd=source.indexOf('\n\n            {tr &&',bestStart);
 if(bestStart<0||bestEnd<0)throw Error('Best anchors missing');
 const best=source.slice(bestStart,bestEnd);
 source=once(source,best,`            {!prototypeCompact && <>${best}</>}`);
 // A single comparison line, without the second caption explaining the same rank.
 const rankStart=source.indexOf('                {prototypeComparison && <View style={{marginTop:12,gap:4}}>');
 const rankEnd=source.indexOf('\n                {tr.next && (',rankStart);
 if(rankStart<0||rankEnd<0)throw Error('Rank anchors missing');
 const rank=source.slice(rankStart,rankEnd);
 source=once(source,rank,`                {prototypeCompact && prototypeComparison ? <Text style={[styles.nextText,{marginTop:12}]}><Text style={styles.bold}>Top {prototypeComparison.ahead < 1 ? '<1' : Math.ceil(prototypeComparison.ahead)}%</Text> · Còn {prototypeComparison.ahead < 1 ? 'chưa đến 1' : Math.ceil(prototypeComparison.ahead)}% người chơi ở phía trước</Text> : <>${rank}</>}`);
 const nextStart=source.indexOf('                {tr.next && (');
 const nextEnd=source.indexOf('\n              </View>\n            )}',nextStart);
 if(nextStart<0||nextEnd<0)throw Error('Next anchors missing');
 const next=source.slice(nextStart,nextEnd);
 source=once(source,next,`                {!prototypeCompact && <>${next}</>}`);
 source=once(source,'<Text style={styles.titleLabel}>Danh hiệu</Text>','{!prototypeCompact && <Text style={styles.titleLabel}>Danh hiệu</Text>}');
 source=once(source,'<Text style={styles.main}>{main}</Text>','<Text style={[styles.main,prototypeCompact&&!desktop&&{fontSize:56,lineHeight:64}]}>{main}</Text>');
 // Full metrics are mounted only after the user requests them.
 source=once(source,'            {saved && (',`            {prototypeCompact && (saved?.status==='pending'||saved?.status==='rejected') && <Text accessibilityLiveRegion="polite" style={[styles.nextText,{color:saved.status==='rejected'?colors.redPen:colors.ink}]}>{saved.message}</Text>}
            {prototypeCompact && <Pressable accessibilityRole="button" accessibilityState={{expanded:previewExpanded}} onPress={()=>setPreviewExpanded(v=>!v)} style={{minHeight:44,justifyContent:'center',marginTop:16,marginBottom:8}}><Text style={[styles.nextText,{marginTop:0,textDecorationLine:'underline'}]}>{previewExpanded?'Thu gọn chi tiết':'Chi tiết ván'}</Text></Pressable>}
            {(!prototypeCompact || previewExpanded) && <View>
            {prototypeCompact && <>${best}${mastery}${next.replace('{tr.next && (','{tr?.next && (')}</>}
            {saved && (`);
 source=once(source,'          </ScrollView>','            </View>}\n          </ScrollView>');
 return source;
};
