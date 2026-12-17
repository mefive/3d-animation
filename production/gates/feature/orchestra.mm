// Render timed MIDI events offline through the system's General MIDI instruments.
#include <AudioToolbox/AudioToolbox.h>
#include <AudioUnit/AudioUnit.h>
#include <vector>
#include <cstdio>
#include <algorithm>
#include <cstdlib>
static void ok(OSStatus code){if(code){fprintf(stderr,"Core Audio %d\n",int(code));exit(2);}}
struct Event{int t,a,b,c;};
int main(int argc,char**argv){
 if(argc<2)return 1;
 AudioComponentDescription d={kAudioUnitType_MusicDevice,kAudioUnitSubType_DLSSynth,kAudioUnitManufacturer_Apple,0,0};
 AudioComponent unit=AudioComponentFindNext(NULL,&d);
 if(!unit)return 4;
 AudioUnit au;ok(AudioComponentInstanceNew(unit,&au));
 const int rate=48000,block=256;
 AudioStreamBasicDescription fmt={rate,kAudioFormatLinearPCM,kAudioFormatFlagsNativeFloatPacked|kAudioFormatFlagIsNonInterleaved,4,1,4,2,32,0};
 ok(AudioUnitSetProperty(au,kAudioUnitProperty_StreamFormat,kAudioUnitScope_Output,0,&fmt,sizeof(fmt)));
 ok(AudioUnitInitialize(au));
 std::vector<Event> events;
 Event note;
 while(scanf("%d %d %d %d",&note.t,&note.a,&note.b,&note.c)==4)events.push_back(note);
 int j=0;float l[block],r[block],snd[block*2];
 struct {UInt32 count;AudioBuffer buf[2];} audio{2,{{1,sizeof(l),l},{1,sizeof(r),r}}};
 AudioTimeStamp ts={};ts.mFlags=kAudioTimeStampSampleTimeValid;
 int n=rate*atoi(argv[1]);
 for(int f=0;f<n;f+=block){
  while(j<(int)events.size()&&events[j].t<f+block){
   auto e=events[j++];ok(MusicDeviceMIDIEvent(au,e.a,e.b,e.c,std::max(e.t-f,0)));
  }
  ts.mSampleTime=f;AudioUnitRenderActionFlags flags=0;
  ok(AudioUnitRender(au,&flags,&ts,0,block,(AudioBufferList*)&audio));
  for(int i=0;i<block;i++){snd[2*i]=l[i];snd[2*i+1]=r[i];}
  fwrite(snd,8,std::min(block,n-f),stdout);
 }
 AudioUnitUninitialize(au);AudioComponentInstanceDispose(au);
}
