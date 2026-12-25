import fs from 'node:fs'
import config from './config.json' with {type:'json'}
const token=process.env.GITHUB_TOKEN
if(!token){
  console.log('No GITHUB_TOKEN. Keeping existing data or using labeled samples.')
  process.exit(0)
}
async function query(fields,after=null){
  const response=await fetch('https://api.github.com/graphql',{
    method:'POST', headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({query:'query($login:String!,$after:String){user(login:$login){'+fields+'}}',
      variables:{login:config.username,after}})
  })
  if(!response.ok) throw Error('GitHub '+response.status)
  const {data,errors}=await response.json()
  if(errors || !data?.user) throw Error(JSON.stringify(errors || 'User missing'))
  return data.user
}
const out={username:config.username,repos:0,stars:0,languages:{},primary:{}}
let cursor=null
do{
  const user=await query(`
    followers{totalCount}
    contributionsCollection{
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      contributionCalendar{weeks{contributionDays{date contributionCount}}}
    }
    repositories(first:50,after:$after,privacy:PUBLIC,ownerAffiliations:[OWNER]){
      pageInfo{hasNextPage endCursor}
      nodes{name stargazerCount primaryLanguage{name}
        languages(first:100){edges{size node{name}} pageInfo{hasNextPage endCursor}}}
    }`,cursor)
  const c=user.contributionsCollection
  Object.assign(out,{followers:user.followers.totalCount,commits:c.totalCommitContributions,
    pr:c.totalPullRequestContributions,issue:c.totalIssueContributions,
    days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,d.contributionCount]))})
  for(const repo of user.repositories.nodes){
    out.repos++
    out.stars+=repo.stargazerCount
    out.primary[repo.name]=repo.primaryLanguage?.name
    let page=repo.languages
    while(page){
      for(const {node,size} of page.edges) out.languages[node.name]=(out.languages[node.name]||0)+size
      page=page.pageInfo.hasNextPage ? (await query('repository(name:'+JSON.stringify(repo.name)+'){languages(first:100,after:$after){edges{size node{name}} pageInfo{hasNextPage endCursor}}}',page.pageInfo.endCursor)).repository.languages : null
    }
  }
  const info=user.repositories.pageInfo
  cursor=info.hasNextPage?info.endCursor:null
}while(cursor)
fs.mkdirSync('profile/data',{recursive:true})
fs.writeFileSync('profile/data/github.json',JSON.stringify(out,null,2))
