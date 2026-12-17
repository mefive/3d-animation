import {inner,outer,gates,gaps,point,line,lakes,roads,rails} from '../../scenes/beijing/src/atlas.js'
import {writeFileSync} from 'node:fs'
const ll=coords=>line(coords).map(([x,z])=>[x,-z])
writeFileSync('artifacts/atlas.json',JSON.stringify({
 inner:ll(inner),outer:ll(outer),gates:gates.map(([n,x,z,...etc])=>[n,...ll([x,z])[0],...etc]),gaps:gaps.map(([n,x,z])=>[n,...ll([x,z])[0]]),lakes:lakes.map(ll),roads:roads.map(([n,w,...xs])=>[n,w,ll(xs)]),rails:rails.map(ll)
}))
